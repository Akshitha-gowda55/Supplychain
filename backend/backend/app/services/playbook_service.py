def generate_playbook(disruption_type: str):
    disruption_type = disruption_type.strip().lower()

    if disruption_type == "supplier_delay":
        return {
            "playbook_title": "Supplier Delay Response",
            "urgency": "High",
            "priority_actions": [
                "Increase safety stock for critical SKUs",
                "Shift partial volume to backup supplier",
                "Prioritize limited supply for high-value orders",
                "Monitor supplier recovery daily"
            ],
            "expected_impact": {
                "service_level_recovery": "+6%",
                "delay_reduction": "-2 days"
            }
        }

    elif disruption_type == "port_closure":
        return {
            "playbook_title": "Port Closure Mitigation",
            "urgency": "Critical",
            "priority_actions": [
                "Reroute shipments through alternate inland hub",
                "Shift urgent loads to rail or air",
                "Increase buffer stock for affected plants",
                "Track ETA changes every 12 hours"
            ],
            "expected_impact": {
                "service_level_recovery": "+8%",
                "delay_reduction": "-3 days"
            }
        }

    elif disruption_type == "demand_surge":
        return {
            "playbook_title": "Demand Surge Stabilization",
            "urgency": "High",
            "priority_actions": [
                "Trigger inventory rebalancing",
                "Increase replenishment priority",
                "Temporarily raise safety stock",
                "Allocate stock to strategic customers first"
            ],
            "expected_impact": {
                "service_level_recovery": "+5%",
                "delay_reduction": "-1.5 days"
            }
        }

    elif disruption_type == "carrier_capacity_issue":
        return {
            "playbook_title": "Carrier Capacity Recovery",
            "urgency": "Medium",
            "priority_actions": [
                "Shift loads to secondary carriers",
                "Consolidate non-urgent shipments",
                "Pre-book critical lane capacity",
                "Escalate premium freight only for urgent orders"
            ],
            "expected_impact": {
                "service_level_recovery": "+4%",
                "delay_reduction": "-1 day"
            }
        }

    elif disruption_type == "route_block":
        return {
            "playbook_title": "Route Block Contingency",
            "urgency": "High",
            "priority_actions": [
                "Switch to alternate route immediately",
                "Prioritize critical deliveries",
                "Re-sequence dispatches",
                "Monitor route restoration status"
            ],
            "expected_impact": {
                "service_level_recovery": "+5%",
                "delay_reduction": "-2 days"
            }
        }

    return {
        "playbook_title": "Standard Disruption Response",
        "urgency": "Medium",
        "priority_actions": [
            "Monitor KPIs closely",
            "Escalate issue to operations team",
            "Activate fallback plan if thresholds worsen"
        ],
        "expected_impact": {
            "service_level_recovery": "+2%",
            "delay_reduction": "-0.5 days"
        }
    }