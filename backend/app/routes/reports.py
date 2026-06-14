from flask import Blueprint, request, jsonify, send_file
from flask_jwt_extended import jwt_required
from app.models import Report, AccessEvent, Alert, User, Rule
from app import db
from datetime import datetime, date, timedelta
from collections import defaultdict
import pandas as pd
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph
from reportlab.lib.styles import getSampleStyleSheet
import io

bp = Blueprint('reports', __name__, url_prefix='/api')

@bp.route('/reports', methods=['POST'])
@jwt_required()
def generate_report():
    period = request.json.get('period', 'day')  # day, week, month
    custom_date = request.json.get('date')
    
    if custom_date:
        base_date = datetime.strptime(custom_date, '%Y-%m-%d').date()
    else:
        base_date = date.today()
    
    # Determine start and end dates based on period
    if period == 'day':
        start_date = datetime.combine(base_date, datetime.min.time())
        end_date = datetime.combine(base_date, datetime.max.time())
        report_name = f"Daily Report - {base_date}"
    elif period == 'week':
        start_date = datetime.combine(base_date - timedelta(days=base_date.weekday()), datetime.min.time())
        end_date = start_date + timedelta(days=6, hours=23, minutes=59, seconds=59)
        report_name = f"Weekly Report - {start_date.date()} to {end_date.date()}"
    elif period == 'month':
        start_date = datetime.combine(base_date.replace(day=1), datetime.min.time())
        next_month = start_date.replace(day=28) + timedelta(days=4)
        end_date = datetime.combine(next_month - timedelta(days=next_month.day), datetime.max.time())
        report_name = f"Monthly Report - {base_date.strftime('%B %Y')}"
    else:
        return jsonify({'error': 'Invalid period. Use day, week, or month.'}), 400
    
    total_events = AccessEvent.query.filter(
        AccessEvent.timestamp >= start_date,
        AccessEvent.timestamp <= end_date
    ).count()
    
    total_alerts = Alert.query.filter(
        Alert.timestamp >= start_date,
        Alert.timestamp <= end_date
    ).count()
    
    critical_alerts = Alert.query.filter(
        Alert.timestamp >= start_date,
        Alert.timestamp <= end_date,
        Alert.severity == 'critical'
    ).count()
    
    high_alerts = Alert.query.filter(
        Alert.timestamp >= start_date,
        Alert.timestamp <= end_date,
        Alert.severity == 'high'
    ).count()
    
    medium_alerts = Alert.query.filter(
        Alert.timestamp >= start_date,
        Alert.timestamp <= end_date,
        Alert.severity == 'medium'
    ).count()
    
    low_alerts = Alert.query.filter(
        Alert.timestamp >= start_date,
        Alert.timestamp <= end_date,
        Alert.severity == 'low'
    ).count()
    
    user_alerts = defaultdict(int)
    alerts = Alert.query.filter(
        Alert.timestamp >= start_date,
        Alert.timestamp <= end_date
    ).all()
    
    for alert in alerts:
        user_alerts[alert.user_id] += 1
    
    top_users = []
    for user_id, count in sorted(user_alerts.items(), key=lambda x: x[1], reverse=True)[:5]:
        user = User.query.get(user_id)
        if user:
            top_users.append({'username': user.username, 'alert_count': count})
    
    rule_alerts = defaultdict(int)
    for alert in alerts:
        rule_alerts[alert.rule_id] += 1
    
    top_rules = []
    for rule_id, count in sorted(rule_alerts.items(), key=lambda x: x[1], reverse=True)[:5]:
        rule = Rule.query.filter_by(rule_id=rule_id).first()
        if rule:
            top_rules.append({'rule_id': rule_id, 'trigger_count': count, 'description': rule.description})
    
    report = Report(
        report_date=base_date,
        period=period,
        report_name=report_name,
        total_events=total_events,
        total_alerts=total_alerts,
        critical_alerts=critical_alerts,
        high_alerts=high_alerts,
        medium_alerts=medium_alerts,
        low_alerts=low_alerts,
        top_risky_users=top_users,
        most_triggered_rules=top_rules
    )
    
    db.session.add(report)
    db.session.commit()
    
    return jsonify(report.to_dict()), 201

@bp.route('/reports', methods=['GET'])
@jwt_required()
def get_reports():
    reports = Report.query.order_by(Report.report_date.desc()).all()
    return jsonify([r.to_dict() for r in reports])

@bp.route('/reports/<int:id>/excel', methods=['GET'])
@jwt_required()
def export_excel(id):
    report = Report.query.get_or_404(id)
    
    data = {
        'Metric': ['Total Events', 'Total Alerts', 'Critical Alerts', 'High Alerts', 'Medium Alerts', 'Low Alerts'],
        'Value': [
            report.total_events,
            report.total_alerts,
            report.critical_alerts,
            report.high_alerts,
            report.medium_alerts,
            report.low_alerts
        ]
    }
    
    df_main = pd.DataFrame(data)
    
    df_users = pd.DataFrame(report.top_risky_users) if report.top_risky_users else pd.DataFrame()
    df_rules = pd.DataFrame(report.most_triggered_rules) if report.most_triggered_rules else pd.DataFrame()
    
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df_main.to_excel(writer, sheet_name='Summary', index=False)
        if not df_users.empty:
            df_users.to_excel(writer, sheet_name='Top Users', index=False)
        if not df_rules.empty:
            df_rules.to_excel(writer, sheet_name='Top Rules', index=False)
    
    output.seek(0)
    
    return send_file(
        output,
        mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        as_attachment=True,
        download_name=f'report_{report.report_date}.xlsx'
    )

@bp.route('/reports/<int:id>/pdf', methods=['GET'])
@jwt_required()
def export_pdf(id):
    report = Report.query.get_or_404(id)
    
    output = io.BytesIO()
    doc = SimpleDocTemplate(output, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []
    
    story.append(Paragraph(f"Daily Alert Summary - {report.report_date}", styles['Title']))
    story.append(Paragraph(f"Generated on: {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')}", styles['Normal']))
    story.append(Paragraph("<br/>", styles['Normal']))
    
    data = [
        ['Metric', 'Value'],
        ['Total Events', str(report.total_events)],
        ['Total Alerts', str(report.total_alerts)],
        ['Critical Alerts', str(report.critical_alerts)],
        ['High Alerts', str(report.high_alerts)],
        ['Medium Alerts', str(report.medium_alerts)],
        ['Low Alerts', str(report.low_alerts)]
    ]
    
    table = Table(data)
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    
    story.append(table)
    doc.build(story)
    
    output.seek(0)
    
    return send_file(
        output,
        mimetype='application/pdf',
        as_attachment=True,
        download_name=f'report_{report.report_date}.pdf'
    )
