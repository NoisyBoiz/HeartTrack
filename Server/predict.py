import sys
import numpy as np
import joblib
import json
import pandas as pd

model = joblib.load("heart_model.pkl")

try:
    input_data = list(map(float, sys.argv[1:]))  # Chuyển đổi thành danh sách số thực
    if len(input_data) != 7:
        raise ValueError("Cần nhập đủ 7 giá trị")

    columns = ["age", "sex", "BMI", "smoke", "alcohol", "heartRate", "spo2"]
    new_df = pd.DataFrame([input_data], columns=columns)
    prediction = model.predict(new_df)
    result = "Bệnh tim" if prediction[0] == 1 else "Không có bệnh"
    print(json.dumps({"predict": result}))

except Exception as e:
    print(json.dumps({"error": str(e)}))
