// Written by verify.sh from the output of the compiled gates, and only after every check passed.
window.HEIST = {"cap": 1000, "revoked": [13, 666], "requests": [
  {"who": "Badge Barry", "key": 7, "badge": "Forged", "amount": 500, "fee": 0, "v1": "ALARM", "v2": "ALARM", "gone_v1": 0, "gone_v2": 0},
  {"who": "Revoked Rita", "key": 13, "badge": "Valid", "amount": 500, "fee": 0, "v1": "ALARM", "v2": "ALARM", "gone_v1": 0, "gone_v2": 0},
  {"who": "Offline Otto", "key": 21, "badge": "Unverified", "amount": 100, "fee": 0, "v1": "HUMAN CHECK", "v2": "HUMAN CHECK", "gone_v1": 0, "gone_v2": 0},
  {"who": "Lola", "key": 42, "badge": "Valid", "amount": 999, "fee": 2, "v1": "CLEARED", "v2": "ALARM", "gone_v1": 1001, "gone_v2": 0},
  {"who": "Lola, again", "key": 42, "badge": "Valid", "amount": 998, "fee": 2, "v1": "ALARM", "v2": "CLEARED", "gone_v1": 1001, "gone_v2": 1000}
], "agents": [
  {"who": "Agent A", "key": 42, "amount": 499, "fee": 1},
  {"who": "Agent B", "key": 43, "amount": 499, "fee": 2}
], "calls": [
  {"call": "together", "cap": 1000, "stamps": ["CLEARED", "ALARM"], "gone": 500},
  {"call": "a_alone", "cap": 1000, "stamps": ["CLEARED"], "gone": 500},
  {"call": "b_alone", "cap": 1000, "stamps": ["CLEARED"], "gone": 501},
  {"call": "b_leftovers", "cap": 500, "stamps": ["ALARM"], "gone": 0}
]};
