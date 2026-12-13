from flask import Flask, render_template, request, jsonify
import pandas as pd
import json
import requests
import json
import datetime
import os
from random import randint
import numpy as np

# ====================================================================
# DATA EXTRACTION
# ====================================================================

baseurl = "https://www.nseindia.com/"
top_gainers_url = 'https://www.nseindia.com/api/live-analysis-variations?index=gainers'
top_losers_url = 'https://www.nseindia.com/api/live-analysis-variations?index=loosers'
nifty_50_AdvDec_url = 'https://www.nseindia.com/api/NextApi/apiClient/marketWatchApi?functionName=getIndicesData&symbol=NIFTY%2050'
fno_AdvDec_url = 'https://www.nseindia.com/api/equity-stockIndices?index=SECURITIES%20IN%20F%26O'
most_active_index_Call_url = 'https://www.nseindia.com/api/snapshot-derivatives-equity?index=calls-index-vol'
most_active_index_put_url = 'https://www.nseindia.com/api/snapshot-derivatives-equity?index=puts-index-vol'
nifty50_option_chain_url = 'https://www.nseindia.com/api/option-chain-v3?type=Indices&symbol=NIFTY&expiry=08-Sep-2026'
expiryDates_AND_strikePrices_url = 'https://www.nseindia.com/api/option-chain-contract-info?symbol=NIFTY'


headers = {
    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36'}
# 'accept-encoding': 'gzip, deflate, br',
# 'accept-language': 'en-US,en;q=0.9',


# def get_ParticularStrikePrice(new_record, filename='particularStrikePrice.json'):
#     if os.path.exists(filename):
#         with open(filename, "r") as f:
#             stored_data = json.load(f)
#     else:
#         stored_data = []

#     stored_data.update(new_record)

#     with open(filename, "w") as f:
#         json.dump(stored_data, f, indent=4)

#     with open(filename, "r") as f:
#         final_data = json.load(f)

#     return final_data


def get_first_THREE_ExpiryDates(xx, category):
    session = requests.Session()
    request = session.get(baseurl, headers=headers)
    cookies = dict(request.cookies)
    raw_info = session.get(
        xx, headers=headers, cookies=cookies).json()
    dat = raw_info[category]
    result = {'expiryDate_01': dat[0],
              'expiryDate_02': dat[1], 'expiryDate_03': dat[2]}
    # print(result)
    return (len(dat))


def get_topGAINER_or_LOSER(xx, category):
    session = requests.Session()
    request = session.get(baseurl, headers=headers)
    cookies = dict(request.cookies)
    raw_info = session.get(
        xx, headers=headers, cookies=cookies).json()
    dat = raw_info[category]['data']
    # print(len(dat))
    return (len(dat))


def read_selectedStrikePrice(full_filename='SelectedStrikePrice.json'):
    with open(full_filename, "r") as f:
        selectedStrikePrice = json.load(f)
        return selectedStrikePrice['SelectedStrikePrice']


def write_selectedStrikePrice(xx, full_filename='SelectedStrikePrice.json'):
    StrkePrice_Data = {'SelectedStrikePrice': xx}
    with open(full_filename, "w") as f:
        json.dump(StrkePrice_Data, f, indent=4)


def get_GAINLOSE_both(categ):
    gainers_count = get_topGAINER_or_LOSER(top_gainers_url, categ)
    losers_count = get_topGAINER_or_LOSER(top_losers_url, categ)
    result = {
        'gainers_count': gainers_count,
        'losers_count': losers_count
    }
    json_result = json.dumps(result)
    # print(json_result)
    return json_result


def get_ADVDEC_count(xx):
    session = requests.Session()
    request = session.get(baseurl, headers=headers)
    cookies = dict(request.cookies)
    raw_info = session.get(
        xx, headers=headers, cookies=cookies).json()
    dat = raw_info['advance']
    # print(dat)
    return (dat)


def get_most_active_index_data(xx):
    session = requests.Session()
    request = session.get(baseurl, headers=headers)
    cookies = dict(request.cookies)
    raw_info = session.get(
        xx, headers=headers, cookies=cookies).json()
    dat = raw_info['OPTIDX']['data']
    # print(len(dat))
    return (dat)


def get_nifty50_Stocks_BS_status(xx, tot_filename="nifty50_stocks_BS_status.json"):
    session = requests.Session()
    request = session.get(baseurl, headers=headers)
    cookies = dict(request.cookies)
    raw_info = session.get(
        xx, headers=headers, cookies=cookies).json()
    dat = raw_info['data']['data']
    now = datetime.datetime.now().strftime("%I:%M %p")

    nifty50_BS_Count = []
    sell_count = 0
    buy_count = 0
    for x in dat:
        today_OP = float(x['open'])
        today_HI = float(x['dayHigh'])
        today_LO = float(x['dayLow'])
        today_CL = float(x['lastPrice'])

        if today_CL < today_OP:
            sell_count = sell_count + 1
        elif today_CL > today_OP:
            buy_count = buy_count + 1

    collect = {'Time': now,
               'BuyCount': buy_count, 'SellCount': sell_count}

    # -- TOTAL DATA IN JSON
    if os.path.exists(tot_filename):
        with open(tot_filename, "r") as f:
            nifty50_BS_Count = json.load(f)
    else:
        nifty50_BS_Count = []

    nifty50_BS_Count.append(collect)

    with open(tot_filename, "w") as f:
        json.dump(nifty50_BS_Count, f, indent=4)

    with open(tot_filename, "r") as f:
        nifty50_BS_Count = json.load(f)

    return nifty50_BS_Count


def get_optionChain_data(xx):
    session = requests.Session()
    request = session.get(baseurl, headers=headers)
    cookies = dict(request.cookies)
    raw_info = session.get(
        xx, headers=headers, cookies=cookies).json()
    dat = raw_info['filtered']['data']
    curr_strike_price = raw_info['records']['underlyingValue']
    # print(f'Current Strike Price: {curr_strike_price}')

    selected_optChain_Data = []
    for x in dat:
        strike_price = x['CE']['strikePrice']
        if strike_price < (curr_strike_price+150) and strike_price > (curr_strike_price-150):
            call_oi = float(x['CE']['openInterest'])
            call_chgOI = float(x['CE']['changeinOpenInterest'])
            call_PREM = float(x['CE']['lastPrice'])
            put_oi = float(x['PE']['openInterest'])
            put_chgOI = float(x['PE']['changeinOpenInterest'])
            put_PREM = float(x['PE']['lastPrice'])
            collect = {'StrikePrice': strike_price,
                       'CALL_OI': call_oi, 'CALL_ChgOI': call_chgOI, 'PUT_OI': put_oi, 'PUT_ChgOI': put_chgOI, 'CALL_PREM': call_PREM, 'PUT_PREM': put_PREM}
            selected_optChain_Data.append(collect)
    # print(selected_optChain_Data)
    return selected_optChain_Data


def get_ChgOI_timeseries_TOTAL(xx, tot_filename="chg_oi_timeseries.json"):
    session = requests.Session()
    request = session.get(baseurl, headers=headers)
    cookies = dict(request.cookies)

    raw_info = session.get(xx, headers=headers, cookies=cookies).json()
    dat = raw_info['filtered']['data']
    curr_strike_price = raw_info['records']['underlyingValue']
    now = datetime.datetime.now().strftime("%I:%M %p")

    call_chgOI = 0
    call_totOI = 0
    call_volm = 0
    call_bidQty = 0
    call_askQty = 0

    put_chgOI = 0
    put_totOI = 0
    put_volm = 0
    put_bidQty = 0
    put_askQty = 0

    call_chgOI_nearest = 0
    put_chgOI_nearest = 0

    for x in dat:
        strike_price = x['CE']['strikePrice']
        if strike_price < (curr_strike_price+200) and strike_price > (curr_strike_price-200):
            call_chgOI_nearest += float(x['CE']['changeinOpenInterest'])
            put_chgOI_nearest += float(x['PE']['changeinOpenInterest'])

        call_chgOI += float(x['CE']['changeinOpenInterest'])
        put_chgOI += float(x['PE']['changeinOpenInterest'])

        call_totOI += float(x['CE']['openInterest'])
        put_totOI += float(x['PE']['openInterest'])

        call_volm += float(x['CE']['totalTradedVolume'])
        put_volm += float(x['PE']['totalTradedVolume'])

        call_bidQty += float(x['CE']['buyQuantity1'])
        put_bidQty += float(x['PE']['buyQuantity1'])

        call_askQty += float(x['CE']['sellQuantity1'])
        put_askQty += float(x['PE']['sellQuantity1'])

    new_record = {
        'Time': now,
        'STRIKE_PRICE': strike_price,
        'CALL_ChgOI': call_chgOI,
        'PUT_ChgOI': put_chgOI,
        'CALL_TotOI': call_totOI,
        'PUT_TotOI': put_totOI,
        'CALL_VOLM': call_volm,
        'PUT_VOLM': put_volm,
        'CALL_BIDQTY': call_bidQty,
        'PUT_BIDQTY': put_bidQty,
        'CALL_ASKQTY': call_askQty,
        'PUT_ASKQTY': put_askQty,
        'CALL_CHGOI_NEAREST': call_chgOI_nearest,
        'PUT_CHGOI_NEAREST': put_chgOI_nearest
    }

    # -- TOTAL DATA IN JSON
    if os.path.exists(tot_filename):
        with open(tot_filename, "r") as f:
            stored_data_tot = json.load(f)
    else:
        stored_data_tot = []

    stored_data_tot.append(new_record)

    with open(tot_filename, "w") as f:
        json.dump(stored_data_tot, f, indent=4)

    with open(tot_filename, "r") as f:
        final_data_tot = json.load(f)

    return final_data_tot


def saveAll_OIData_intoLocalDrive(xx, partStrk, full_filename="All_OI_TypeOfData.json"):
    session = requests.Session()
    request = session.get(baseurl, headers=headers)
    cookies = dict(request.cookies)

    raw_info = session.get(xx, headers=headers, cookies=cookies).json()
    dat = raw_info['filtered']['data']
    now = datetime.datetime.now().strftime("%I:%M %p")
    curr_strike_price = raw_info['records']['underlyingValue']

    new_rows = []

    for x in dat:
        strike_price = x['CE']['strikePrice']
        if strike_price < (curr_strike_price+2000) and strike_price > (curr_strike_price-2000):
            call_oi = float(x['CE']['openInterest'])
            call_chgOI = float(x['CE']['changeinOpenInterest'])
            put_oi = float(x['PE']['openInterest'])
            put_chgOI = float(x['PE']['changeinOpenInterest'])

            collect = {'TS': now, 'StrikePrice': strike_price,
                       'CALL_ChgOI': call_chgOI, 'PUT_ChgOI': put_chgOI,
                       'CALL_OI': call_oi, 'PUT_OI': put_oi}
            new_rows.append(collect)
    # print(selected_optChain_Data)

    full_dat_append = {
        'ts': now,
        'Rows': new_rows
    }

    # -- FULL DATA IN JSON
    # if os.path.exists(full_filename):
    #     with open(full_filename, "r") as f:
    #         history = json.load(f)
    # else:
    #     history = []
    history = safe_load_json(full_filename)

    history.append(full_dat_append)

    with open(full_filename, "w") as f:
        json.dump(history, f, indent=4)

    with open(full_filename, "r") as f:
        latest_history = json.load(f)

    # print(f'choose particular strike from app.py: {partStrk}')
    new_partiular_strikePrc_list = []
    for x in latest_history:
        for y in x['Rows']:
            if y['StrikePrice'] == int(partStrk):
                new_partiular_strikePrc_list.append(y)

    # print(f'Data Type: {type(new_partiular_strikePrc_list)}')
    # print(f'Data Length: {len(new_partiular_strikePrc_list)}')
    # print(new_partiular_strikePrc_list)
    return new_partiular_strikePrc_list


def get_ChgOI_timeseries_FULL(xx, partStrk, full_filename="FULL_chg_oi_timeseries.json"):
    session = requests.Session()
    request = session.get(baseurl, headers=headers)
    cookies = dict(request.cookies)

    raw_info = session.get(xx, headers=headers, cookies=cookies).json()
    dat = raw_info['filtered']['data']
    now = datetime.datetime.now().strftime("%I:%M %p")
    curr_strike_price = raw_info['records']['underlyingValue']

    new_rows = []

    for i in range(len(dat)):
        x = dat[i]
        if i > 1 and i < (len(dat)-2):
            prev_1 = dat[i-1]
            prev_2 = dat[i-2]
            next_1 = dat[i+1]
            next_2 = dat[i+2]
        strike_price = x['CE']['strikePrice']
        if strike_price < (curr_strike_price+2000) and strike_price > (curr_strike_price-2000):
            call_oi = float(x['CE']['openInterest'])
            call_chgOI = float(x['CE']['changeinOpenInterest'])
            call_PREM = float(x['CE']['lastPrice'])
            put_oi = float(x['PE']['openInterest'])
            put_chgOI = float(x['PE']['changeinOpenInterest'])
            put_PREM = float(x['PE']['lastPrice'])

            call_ChgOI_PREV_01 = float(prev_1['CE']['changeinOpenInterest'])
            call_ChgOI_PREV_02 = float(prev_2['CE']['changeinOpenInterest'])
            call_ChgOI_NEXT_01 = float(next_1['CE']['changeinOpenInterest'])
            call_ChgOI_NEXT_02 = float(next_2['CE']['changeinOpenInterest'])

            put_ChgOI_PREV_01 = float(prev_1['PE']['changeinOpenInterest'])
            put_ChgOI_PREV_02 = float(prev_2['PE']['changeinOpenInterest'])
            put_ChgOI_NEXT_01 = float(next_1['PE']['changeinOpenInterest'])
            put_ChgOI_NEXT_02 = float(next_2['PE']['changeinOpenInterest'])

            collect = {'TS': now, 'StrikePrice': strike_price,
                       'CALL_ChgOI': call_chgOI, 'PUT_ChgOI': put_chgOI,
                       'CALL_TotOI': call_oi, 'PUT_TotOI': put_oi,
                       'CALL_ChgOI_PREV01': call_ChgOI_PREV_01, 'PUT_ChgOI_PREV01': put_ChgOI_PREV_01,
                       'CALL_ChgOI_PREV02': call_ChgOI_PREV_02, 'PUT_ChgOI_PREV02': put_ChgOI_PREV_02,

                       'CALL_ChgOI_NEXT01': call_ChgOI_NEXT_01, 'PUT_ChgOI_NEXT01': put_ChgOI_NEXT_01,
                       'CALL_ChgOI_NEXT02': call_ChgOI_NEXT_02, 'PUT_ChgOI_NEXT02': put_ChgOI_NEXT_02,

                       'CALL_OI': call_oi, 'PUT_OI': put_oi, 'CALL_PREM': call_PREM, 'PUT_PREM': put_PREM}
            new_rows.append(collect)
    # print(selected_optChain_Data)

    full_dat_append = {
        'ts': now,
        'Rows': new_rows
    }

    # -- FULL DATA IN JSON
    # if os.path.exists(full_filename):
    #     with open(full_filename, "r") as f:
    #         history = json.load(f)
    # else:
    #     history = []
    history = safe_load_json(full_filename)

    history.append(full_dat_append)

    with open(full_filename, "w") as f:
        json.dump(history, f, indent=4)

    with open(full_filename, "r") as f:
        latest_history = json.load(f)

    # print(f'choose particular strike from app.py: {partStrk}')
    new_partiular_strikePrc_list = []
    for x in latest_history:
        for y in x['Rows']:
            if y['StrikePrice'] == int(partStrk):
                new_partiular_strikePrc_list.append(y)

    # print(f'Data Type: {type(new_partiular_strikePrc_list)}')
    # print(f'Data Length: {len(new_partiular_strikePrc_list)}')
    # print(new_partiular_strikePrc_list)
    return new_partiular_strikePrc_list


def safe_load_json(full_filename):
    import json
    import os

    if not os.path.exists(full_filename):
        return []

    if os.path.getsize(full_filename) == 0:
        return []

    try:
        with open(full_filename, "r", encoding="utf-8") as f:
            return json.load(f)

    except json.JSONDecodeError as e:
        print("JSON file is corrupted or partially written")
        print("Error:", e)
        print("Line:", e.lineno)
        print("Column:", e.colno)

        return []


def locateErrorData():
    json_file = "strikePrice_tbl_JSON.json"

    try:
        with open(json_file, "r", encoding="utf-8") as f:
            history = json.load(f)
            print(history)

    except json.JSONDecodeError as e:
        print(f"Line    : {e.lineno}")
        print(f"Column  : {e.colno}")
        print(f"Position: {e.pos}")

        with open(json_file, "r", encoding="utf-8") as f:
            lines = f.readlines()

        start = max(0, e.lineno - 5)
        end = min(len(lines), e.lineno + 5)

        print("\nProblem Area:\n")

        for i in range(start, end):
            print(f"{i+1}: {lines[i]}")


def fetch_strikePrice_ChgOI_forTableData(xx, full_filename="strikePrice_tbl_JSON.json"):
    try:
        session = requests.Session()
        request = session.get(baseurl, headers=headers)
        cookies = dict(request.cookies)

        raw_info = session.get(xx, headers=headers, cookies=cookies).json()
        dat = raw_info['filtered']['data']
        # now = datetime.datetime.now().strftime("%I:%M %p")
        now = (datetime.datetime.now() +
               datetime.timedelta(minutes=1)).strftime("%I:%M %p")
        curr_strike_price = raw_info['records']['underlyingValue']

        new_rows = []

        for x in dat:
            strike_price = x['CE']['strikePrice']
            if strike_price < (curr_strike_price+500) and strike_price > (curr_strike_price-500):
                call_chgOI = float(x['CE']['changeinOpenInterest'])
                put_chgOI = float(x['PE']['changeinOpenInterest'])

                collect = {'Time': now, 'StrikePrice': strike_price,
                           'CALL_ChgOI': call_chgOI, 'PUT_ChgOI': put_chgOI}
                new_rows.append(collect)
        # print(selected_optChain_Data)

        full_dat_append = {
            'ts': now,
            'Rows': new_rows
        }

        # -- FULL DATA IN JSON
        # if os.path.exists(full_filename):
        #     with open(full_filename, "r") as f:
        #         history = json.load(f)
        #         # print(history)
        # else:
        #     history = []
        history = safe_load_json(full_filename)

        history.append(full_dat_append)

        with open(full_filename, "w") as f:
            json.dump(history, f, indent=4)

        with open(full_filename, "r") as f:
            latest_history = json.load(f)

        # print(latest_history)
        return latest_history
    except:
        print("Error Details Below==>\n")
        locateErrorData()


# def create_CE_tbl(data):

#     final_df = None
#     processed_ts = set()

#     for snapshot in data:

#         time_col = snapshot["ts"]

#         if time_col in processed_ts:
#             print(f"ALERT ==> Duplicate timestamp found: {time_col}")
#             continue

#         processed_ts.add(time_col)

#         rows = snapshot["Rows"]

#         temp_df = pd.DataFrame(rows)[
#             ["StrikePrice", "CALL_ChgOI"]
#         ]

#         temp_df.rename(
#             columns={"CALL_ChgOI": time_col},
#             inplace=True
#         )

#         if final_df is None:
#             final_df = temp_df
#         else:
#             final_df = final_df.merge(
#                 temp_df,
#                 on="StrikePrice",
#                 how="outer"
#             )

#     # Calculate difference between consecutive timestamp columns
#     time_cols = final_df.columns[1:]

#     final_df[time_cols] = (
#         final_df[time_cols]
#         .diff(axis=1)
#         .fillna(final_df[time_cols].iloc[:, 0])
#     )

#     return final_df


def create_CE_tbl(data):
    # print(f"Processing {len(data)} snapshots")
    final_df = None
    processed_ts = set()

    # ========================================
    # Create dataframe
    # ========================================
    for snapshot in data:
        time_col = snapshot["ts"]
        if time_col in processed_ts:
            print(f"ALERT ==> Duplicate timestamp found: {time_col}")
            continue

        processed_ts.add(time_col)
        rows = snapshot["Rows"]
        temp_df = pd.DataFrame(rows)[
            ["StrikePrice", "CALL_ChgOI"]
        ]

        # Take middle 5 strike prices
        if len(temp_df) > 5:
            mid = len(temp_df) // 2
            start_idx = max(0, mid - 2)
            end_idx = start_idx + 5
            temp_df = temp_df.iloc[start_idx:end_idx]

        temp_df.rename(
            columns={"CALL_ChgOI": time_col},
            inplace=True
        )

        # print('TempDF')
        # print(temp_df)

        if final_df is None:
            final_df = temp_df

        else:
            final_df = final_df.merge(
                temp_df,
                on="StrikePrice",
                how="outer"
            )

    # ========================================
    # Calculate delta between timestamps
    # ========================================

    time_cols = final_df.columns[1:]

    final_df[time_cols] = (
        final_df[time_cols]
        .diff(axis=1)
        .fillna(final_df[time_cols].iloc[:, 0])
    )

    # Sort StrikePrice descending
    final_df = final_df.sort_values(
        by="StrikePrice",
        ascending=False
    ).reset_index(drop=True)

    return final_df


# def create_PE_tbl(data):

#     final_df = None
#     processed_ts = set()

#     for snapshot in data:

#         time_col = snapshot["ts"]

#         if time_col in processed_ts:
#             print(f"ALERT ==> Duplicate timestamp found: {time_col}")
#             continue

#         processed_ts.add(time_col)

#         rows = snapshot["Rows"]

#         temp_df = pd.DataFrame(rows)[
#             ["StrikePrice", "PUT_ChgOI"]
#         ]

#         temp_df.rename(
#             columns={"PUT_ChgOI": time_col},
#             inplace=True
#         )

#         if final_df is None:
#             final_df = temp_df
#         else:
#             final_df = final_df.merge(
#                 temp_df,
#                 on="StrikePrice",
#                 how="outer"
#             )

#     # Calculate difference between consecutive timestamp columns
#     time_cols = final_df.columns[1:]

#     final_df[time_cols] = (
#         final_df[time_cols]
#         .diff(axis=1)
#         .fillna(final_df[time_cols].iloc[:, 0])
#     )

#     return final_df

def create_PE_tbl(data):
    # print(f"Processing {len(data)} snapshots")
    final_df = None
    processed_ts = set()

    # ========================================
    # Create dataframe
    # ========================================
    for snapshot in data:
        time_col = snapshot["ts"]
        if time_col in processed_ts:
            print(f"ALERT ==> Duplicate timestamp found: {time_col}")
            continue

        processed_ts.add(time_col)
        rows = snapshot["Rows"]
        temp_df = pd.DataFrame(rows)[
            ["StrikePrice", "PUT_ChgOI"]
        ]

        # Take middle 5 strike prices
        if len(temp_df) > 5:
            mid = len(temp_df) // 2
            start_idx = max(0, mid - 2)
            end_idx = start_idx + 5
            temp_df = temp_df.iloc[start_idx:end_idx]

        temp_df.rename(
            columns={"PUT_ChgOI": time_col},
            inplace=True
        )

        # print('TempDF')
        # print(temp_df)

        if final_df is None:
            final_df = temp_df

        else:
            final_df = final_df.merge(
                temp_df,
                on="StrikePrice",
                how="outer"
            )

    # ========================================
    # Calculate delta between timestamps
    # ========================================

    time_cols = final_df.columns[1:]

    final_df[time_cols] = (
        final_df[time_cols]
        .diff(axis=1)
        .fillna(final_df[time_cols].iloc[:, 0])
    )

    # Sort StrikePrice descending
    final_df = final_df.sort_values(
        by="StrikePrice",
        ascending=False
    ).reset_index(drop=True)

    return final_df


def create_signal_tbl(data):

    ce_df = create_CE_tbl(data)
    pe_df = create_PE_tbl(data)

    signal_df = pd.DataFrame()
    signal_df["StrikePrice"] = ce_df["StrikePrice"]

    for col in ce_df.columns[1:]:

        signal_df[col] = np.where(
            ce_df[col] > pe_df[col],
            "S",
            np.where(
                ce_df[col] < pe_df[col],
                "B",
                "C"
            )
        )

    return signal_df


# def get_ChgOI_timeseries(xx):
#     session = requests.Session()
#     request = session.get(baseurl, headers=headers)
#     cookies = dict(request.cookies)
#     raw_info = session.get(
#         xx, headers=headers, cookies=cookies).json()
#     dat = raw_info['filtered']['data']

#     new_tbl = []
#     call_chgOI = 0
#     put_chgOI = 0
#     for x in dat:
#         call_chgOI = call_chgOI + (float(x['CE']['changeinOpenInterest']))
#         put_chgOI = put_chgOI + (float(x['PE']['changeinOpenInterest']))
#     now = datetime.datetime.now()
#     collect = {'Time': now, 'CALL_ChgOI': call_chgOI, 'PUT_ChgOI': put_chgOI}
#     new_tbl.append(collect)
#     print('Time Series Data')
#     print(new_tbl)
#     # new_tbl should be saved in JSON format locally like appending method then the appended file should be returned
#     return new_tbl

# ====================================================================
# FLASK APP
# ====================================================================


app = Flask(__name__)

app.config['SECRET_KEY'] = 'asldfkjweoirsdvn34535_ng3lkga'


@app.route('/')
def home():
    return render_template('index.html')


@app.route('/nifty50__activedecline')
def nifty50__activedecline():
    result_dict = get_ADVDEC_count(nifty_50_AdvDec_url)
    advance_count = result_dict['advances']
    decline_count = result_dict['declines']
    labels = ['Advance', 'Decline']
    data = [advance_count, decline_count]
    return jsonify({'labels': labels, 'data': data})


@app.route('/nifty50__gainerslosers')
def nifty50__gainerslosers():
    result = get_GAINLOSE_both("NIFTY")
    result_dict = json.loads(result)
    gainers_count = result_dict['gainers_count']
    losers_count = result_dict['losers_count']
    labels = ['Gainers', 'Losers']
    data = [gainers_count, losers_count]
    return jsonify({'labels': labels, 'data': data})


@app.route('/fno__activedecline')
def fno__activedecline():
    result_dict = get_ADVDEC_count(fno_AdvDec_url)
    advance_count = result_dict['advances']
    decline_count = result_dict['declines']
    labels = ['Advance', 'Decline']
    data = [advance_count, decline_count]
    return jsonify({'labels': labels, 'data': data})


@app.route('/fno__gainerslosers')
def fno__gainerslosers():
    result = get_GAINLOSE_both("FOSec")
    result_dict = json.loads(result)
    gainers_count = result_dict['gainers_count']
    losers_count = result_dict['losers_count']
    labels = ['Gainers', 'Losers']
    data = [gainers_count, losers_count]
    return jsonify({'labels': labels, 'data': data})


@app.route('/most_active_index_call')
def most_active_index_call():
    result = get_most_active_index_data(most_active_index_Call_url)
    # print(type(result))
    return result


@app.route('/most_active_index_put')
def most_active_index_put():
    result = get_most_active_index_data(most_active_index_put_url)
    # print(type(result))
    return result


@app.route('/getOptionChainData')
def getOptionChainData():
    # exp_date = get_first_THREE_ExpiryDates(expiryDates_AND_strikePrices_url,'expiryDates')
    result = get_optionChain_data(nifty50_option_chain_url)
    return result


@app.route('/getChgOITimeSeriesData_TOTAL')
def getChgOITimeSeriesData_TOTAL():
    fetch_strikePrice_ChgOI_forTableData(nifty50_option_chain_url)
    result = get_ChgOI_timeseries_TOTAL(nifty50_option_chain_url)
    return result


@app.route('/getChgOITimeSeriesData_SHAREPERCT')
def getChgOITimeSeriesData_SHAREPERCT():
    result = get_ChgOI_timeseries_TOTAL(nifty50_option_chain_url)
    return result


@app.route('/getChgOITimeSeriesData_FULL', methods=['GET', 'POST'])
def getChgOITimeSeriesData_FULL():
    if request.method == 'POST':
        new_val = request.form['particularStrikePrice']
        # print(f'New Post Value: {new_val}')
        write_selectedStrikePrice(new_val)
        partStrkPrice = read_selectedStrikePrice()
        # print(f'------>Check PartStrike: {partStrkPrice}')
        # print(type(partStrkPrice))
        result = get_ChgOI_timeseries_FULL(
            nifty50_option_chain_url, partStrkPrice)
        return render_template('index.html')
        # return result
    partStrkPrice = read_selectedStrikePrice()
    # print(f'------>Check PartStrike: {partStrkPrice}')
    # print(type(partStrkPrice))
    result = get_ChgOI_timeseries_FULL(
        nifty50_option_chain_url, partStrkPrice)
    return result
    # return render_template('index.html')


# @app.route('/ce_Table_timeSeries')
# def ce_table_timeseries():
#     # -- FULL DATA IN LOCAL JSON
#     local_json_filename = 'strikePrice_tbl_JSON.json'
#     if os.path.exists(local_json_filename):
#         with open(local_json_filename, "r") as f:
#             data = json.load(f)
#     else:
#         data = []
#     # data = fetch_strikePrice_ChgOI_forTableData(nifty50_option_chain_url)

#     # # Taking only middle 5 records from Dataframe
#     # # mid = len(data) // 2
#     # # middle_5 = data.iloc[mid-2: mid+3]
#     # # print(middle_5)

#     # # Taking only middle 5 records from list
#     # mid = len(data) // 2
#     # middle_5 = data[mid-2 : mid+3]

#     call_oi_df = create_CE_tbl(data)
#     ce_html_tbl = call_oi_df.to_html(
#         index=False, table_id='ceChgOI_StrkePrice_tbl', classes='strikePrice-table-container')
#     # print(ce_html_tbl)
#     return ce_html_tbl


# @app.route('/pe_Table_timeSeries')
# def pe_table_timeseries():
#     local_json_filename = 'strikePrice_tbl_JSON.json'
#     # -- FULL DATA IN LOCAL JSON
#     if os.path.exists(local_json_filename):
#         with open(local_json_filename, "r") as f:
#             data = json.load(f)
#     else:
#         data = []
#     # data = fetch_strikePrice_ChgOI_forTableData(nifty50_option_chain_url)
#     put_oi_df = create_PE_tbl(data)
#     pe_html_tbl = put_oi_df.to_html(
#         index=False, table_id='peChgOI_StrkePrice_tbl', classes='strikePrice-table-container')
#     # print(ce_html_tbl)
#     return pe_html_tbl


# @app.route('/cepe_Signal_table_timeseries')
# def cepe_Signal_table_timeseries():
#     local_json_filename = 'strikePrice_tbl_JSON.json'
#     # -- FULL DATA IN LOCAL JSON
#     if os.path.exists(local_json_filename):
#         with open(local_json_filename, "r") as f:
#             data = json.load(f)
#     else:
#         data = []
#     # data = fetch_strikePrice_ChgOI_forTableData(nifty50_option_chain_url)
#     final_signal_df = create_signal_tbl(data)
#     cepeSignal_html_tbl = final_signal_df.to_html(
#         index=False, table_id='cepeSIGNAL_HTMLtbl', classes='strikePrice-table-container')
#     return cepeSignal_html_tbl


# @app.route('/cepe_Table_BUYSELL_remark')
# def pe_table_timeseries():
#     local_json_filename = 'strikePrice_tbl_JSON.json'
#     # -- FULL DATA IN LOCAL JSON
#     if os.path.exists(local_json_filename):
#         with open(local_json_filename, "r") as f:
#             data = json.load(f)
#     else:
#         data = []
#     # data = fetch_strikePrice_ChgOI_forTableData(nifty50_option_chain_url)
#     put_oi_df = create_PE_tbl(data)
#     pe_html_tbl = put_oi_df.to_html(
#         index=False, table_id='peChgOI_StrkePrice_tbl', classes='strikePrice-table-container')
#     # print(ce_html_tbl)
#     return pe_html_tbl


@app.route('/selectedStrikPriceAPI')
def selectedStrikPriceAPI():
    x = read_selectedStrikePrice()
    return x


# @app.route('/nifty50_StocksBuySell_Count')
# def nifty50_AdvDec_main():
#     x = get_nifty50_Stocks_BS_status(nifty_50_AdvDec_url)
#     return x


@app.route('/stockoption')
def stockoption():
    return render_template('stkopt.html')

# @app.route('/updateParticularStrikePrice')
# def updateParticularStrikePrice():
#     curr_val = request.form.get('particularStrikePrice')
#     latestValue = get_ParticularStrikePrice(curr_val)
#     print(latestValue)
#     return latestValue


if __name__ == "__main__":
    app.run(debug=True)
