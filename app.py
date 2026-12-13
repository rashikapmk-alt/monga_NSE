from flask import Flask, render_template, request, jsonify
import pandas as pd
import json
import requests
import json
import datetime
import os
from random import randint

# ====================================================================
# DATA EXTRACTION
# ====================================================================

baseurl = "https://www.nseindia.com/"
top_gainers_url = 'https://www.nseindia.com/api/live-analysis-variations?index=gainers'
top_losers_url = 'https://www.nseindia.com/api/live-analysis-variations?index=loosers'
nifty_50_AdvDec_url = 'https://www.nseindia.com/api/equity-stockIndices?index=NIFTY%2050'
fno_AdvDec_url = 'https://www.nseindia.com/api/equity-stockIndices?index=SECURITIES%20IN%20F%26O'
most_active_index_Call_url = 'https://www.nseindia.com/api/snapshot-derivatives-equity?index=calls-index-vol'
most_active_index_put_url = 'https://www.nseindia.com/api/snapshot-derivatives-equity?index=puts-index-vol'
nifty50_option_chain_url = 'https://www.nseindia.com/api/option-chain-v3?type=Indices&symbol=NIFTY&expiry=05-May-2026'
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
    print(result)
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
        if strike_price < (curr_strike_price+500) and strike_price > (curr_strike_price-500):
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

    for x in dat:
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
        'CALL_ChgOI': call_chgOI,
        'PUT_ChgOI': put_chgOI,
        'CALL_TotOI': call_totOI,
        'PUT_TotOI': put_totOI,
        'CALL_VOLM': call_volm,
        'PUT_VOLM': put_volm,
        'CALL_BIDQTY': call_bidQty,
        'PUT_BIDQTY': put_bidQty,
        'CALL_ASKQTY': call_askQty,
        'PUT_ASKQTY': put_askQty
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
        x=dat[i]
        if i > 1 and i<(len(dat)-2):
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
                       'CALL_ChgOI': call_chgOI,'PUT_ChgOI': put_chgOI,
                       'CALL_ChgOI_PREV01':call_ChgOI_PREV_01,'PUT_ChgOI_PREV01':put_ChgOI_PREV_01,
                       'CALL_ChgOI_PREV02':call_ChgOI_PREV_02,'PUT_ChgOI_PREV02':put_ChgOI_PREV_02,

                       'CALL_ChgOI_NEXT01':call_ChgOI_NEXT_01,'PUT_ChgOI_NEXT01':put_ChgOI_NEXT_01,
                       'CALL_ChgOI_NEXT02':call_ChgOI_NEXT_02,'PUT_ChgOI_NEXT02':put_ChgOI_NEXT_02,                       

                       'CALL_OI': call_oi, 'PUT_OI': put_oi, 'CALL_PREM': call_PREM, 'PUT_PREM': put_PREM}
            new_rows.append(collect)
    # print(selected_optChain_Data)

    full_dat_append = {
        'ts': now,
        'Rows': new_rows
    }

    # -- FULL DATA IN JSON
    if os.path.exists(full_filename):
        with open(full_filename, "r") as f:
            history = json.load(f)
    else:
        history = []

    history.append(full_dat_append)

    with open(full_filename, "w") as f:
        json.dump(history, f, indent=4)

    with open(full_filename, "r") as f:
        latest_history = json.load(f)

    print(f'choose particular strike from app.py: {partStrk}')
    new_partiular_strikePrc_list = []
    for x in latest_history:
        for y in x['Rows']:
            if y['StrikePrice'] == int(partStrk):
                new_partiular_strikePrc_list.append(y)

    print(f'Data Type: {type(new_partiular_strikePrc_list)}')
    print(f'Data Length: {len(new_partiular_strikePrc_list)}')
    print(new_partiular_strikePrc_list)
    return new_partiular_strikePrc_list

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
    result = get_ChgOI_timeseries_TOTAL(nifty50_option_chain_url)
    return result


@app.route('/getChgOITimeSeriesData_FULL', methods=['GET', 'POST'])
def getChgOITimeSeriesData_FULL():
    if request.method == 'POST':
        new_val = request.form['particularStrikePrice']
        print(f'New Post Value: {new_val}')
        write_selectedStrikePrice(new_val)
        partStrkPrice = read_selectedStrikePrice()
        print(f'------>Check PartStrike: {partStrkPrice}')
        print(type(partStrkPrice))
        result = get_ChgOI_timeseries_FULL(
            nifty50_option_chain_url, partStrkPrice)
        return render_template('index.html')
    partStrkPrice = read_selectedStrikePrice()
    print(f'------>Check PartStrike: {partStrkPrice}')
    print(type(partStrkPrice))
    result = get_ChgOI_timeseries_FULL(
        nifty50_option_chain_url, partStrkPrice)
    return result


@app.route('/selectedStrikPriceAPI')
def selectedStrikPriceAPI():
    x = read_selectedStrikePrice()
    return x

# @app.route('/updateParticularStrikePrice')
# def updateParticularStrikePrice():
#     curr_val = request.form.get('particularStrikePrice')
#     latestValue = get_ParticularStrikePrice(curr_val)
#     print(latestValue)
#     return latestValue


if __name__ == "__main__":
    app.run(debug=True)
