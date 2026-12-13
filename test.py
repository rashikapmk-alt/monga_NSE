import pandas as pd
import json


path = r'D:\OPT_CHN_ANALYSIS_webserver\Recycle data\june\30-6-26\chg_oi_timeseries.json'

# Use 'load' for file objects
with open(path, 'r') as file:
    x = json.load(file)

df = pd.DataFrame(x)
df.to_excel('OI_OI_OI.xlsx',index=False)
print('Excel File Created...!')


# for dat in x:
#     print(dat)