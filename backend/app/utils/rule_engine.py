from datetime import datetime
from app.models import Rule, Exception
import re

class RuleEngine:
    def __init__(self):
        pass
    
    def evaluate_event(self, event):
        alerts = []
        rules = Rule.query.filter_by(enabled=True).all()
        
        for rule in rules:
            self.evaluate_rule(rule, event, alerts)
        
        return alerts
    
    def evaluate_rule(self, rule, event, alerts):
        if self.check_exception(rule, event):
            return
        
        if self.match_condition(rule.condition, event):
            alerts.append({
                'rule_id': rule.rule_id,
                'severity': rule.severity
            })
    
    def check_exception(self, rule, event):
        exceptions = Exception.query.filter_by(rule_id=rule.rule_id).all()
        
        for exc in exceptions:
            if exc.department == event.department:
                if exc.allowed_day:
                    event_day = event.timestamp.strftime('%A')
                    if event_day == exc.allowed_day:
                        return True
                
                if exc.allowed_resource and exc.allowed_resource == event.resource:
                    return True
                
                if exc.allowed_user and exc.allowed_user == event.username:
                    return True
        
        return False
    
    def match_condition(self, condition, event):
        try:
            event_data = event.to_dict()
            event_data['access_time'] = event.timestamp.hour
            event_data['access_time'] = event.timestamp.hour
            event_dict = event_data
            
            eval_context = {
                'event': event_dict,
                'access_time': event.timestamp.hour,
                'data_sensitivity': event.data_sensitivity,
                'rowcount': event.rowcount,
                'failed_attempts': event.failed_attempts,
                'new_ip': event.new_ip,
                'department': event.department
            }
            
            condition = condition.replace('AND', 'and').replace('OR', 'or').replace('NOT', 'not')
            condition = self.translate_condition(condition)
            return eval(condition, {}, eval_context)
        except Exception as e:
            print(f"Error evaluating condition: {e}")
            return False
    
    def translate_condition(self, condition):
        condition = condition.replace('access_time NOT IN (8-18)', 'not (access_time >= 8 and access_time <= 18)')
        condition = condition.replace('access_time IN (8-18)', '(access_time >= 8 and access_time <= 18)')
        return condition
