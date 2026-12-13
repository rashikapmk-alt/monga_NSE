let chgOIInterval_FULL = null;
let chgOIInterval_TOTAL = null;
let chgOIInterval_EACHSTRIKE = null;
let TOT_OIInterval_EACHSTRIKE = null;
// let nifty50_BS_Interval_TOTAL = null;
// let ceTable_forEachStrikePrices = null;
// let peTable_forEachStrikePrices = null;
// let power_StrikePrices = null;
// let cepe_RemarkSignal = null;
let chgOI_SharePercentage = null;
const chartInstances = {};

// updateChart('nifty50__activedecline','nifty-activedecline-chart','msg-sts_01','msg-sts_01_bar1','msg-sts_01_bar2');
// updateChart('nifty50__gainerslosers','nifty-gainerslosers-chart','msg-sts_02','msg-sts_02_bar1','msg-sts_02_bar2');
// updateChart('fno__activedecline','fno-activedecline-chart','msg-sts_03','msg-sts_03_bar1','msg-sts_03_bar2');
// updateChart('fno__gainerslosers','fno-gainerslosers-chart','msg-sts_04','msg-sts_04_bar1','msg-sts_04_bar2');
loadTable_call('most_active_index_call','msg-sts_10');
// nifty50_Stocs_BSTrend_jsFunc('nifty50_StocksBuySell_Count','nifty50_Stocs_BSTrend_canvas','msg-sts_05')
loadTable_put('most_active_index_put','msg-sts_11');
getOptionChainData_OI('getOptionChainData','oi_chart','msg-sts_08');
getOptionChainData_ChgOI('getOptionChainData','chgoi_chart','msg-sts_07');
getChgOI_timely_Data_TOTAL('getChgOITimeSeriesData_TOTAL','chgOI_timelydata_TOTAL','msg-sts_09');
getChgOI_timely_Data_FULL('getChgOITimeSeriesData_FULL','chgOI_timelydata_FULL','msg-sts_06');
getChgOI_timely_Data_SHAREPERCT('getChgOITimeSeriesData_SHAREPERCT','chgOI_sharePercentage','msg-sts_02');
// powerStrikePrice_func('getChgOITimeSeriesData_FULL','particularStrikePOWER','msg-sts_02')
// loadCallOITable('ce_Table_timeSeries','call_ChangeOI_timeSeries_Table','msg-sts_04')
// loadPutOITable('pe_Table_timeSeries','put_ChangeOI_timeSeries_Table','msg-sts_03')
// load_CEPE_remarkTable('cepe_Signal_table_timeseries','cepeSIGNAL_HTML_TABLE','msg-sts_01')
// nifty50_BScount_timely_fetch();
// refresh_callStrikePrices_Table();
// refresh_putStrikePrices_Table();
// refresh_powerStrikePrice_chart();
refresh_CEPE_SHAREPERCENTAGE();
// refresh_CEPE_remarkTbl();
TOTALOI_eachStrikePrice();
chgOI_timely_fetch_TOTAL();
chgOI_timely_fetch_FULL();
chgOI_eachStrikePrice();
selectedStrikPriceAPI_func();

function testinng()
{
    window.alert('hai...da !');
}

// =========================================================================
// nifty50__activedecline
// =========================================================================
async function updateChart(apiPATH,canvasID,msgStsID,bar1_val,bar2_val)
{
    // alert('hai...');
    document.getElementById(msgStsID).innerText = "Loading...";
    const obj = await fetch(apiPATH);
    const respJSON = await obj.json();

    let labels = respJSON['labels'];
    let chartData = respJSON['data'];
    // console.log("LABELS-TYPE" + typeof(labels));
    // console.log("CHARTDATA-TYPE" + typeof(chartData));
    
    // document.getElementById(canvasID).innerText = labels;
    populate_chart(labels,chartData,canvasID,msgStsID,bar1_val,bar2_val)
}

function populate_chart(x,y,canvasID,msgStsID,bar1_val,bar2_val)
{    
    const ctx = document.getElementById(canvasID);

    if (chartInstances[canvasID]) {
        chartInstances[canvasID].destroy();
    }

    const data = {
        labels: x,
        datasets: [{
            label: x,
            backgroundColor: [
                'rgb(0, 255, 0)',  // Green for Advance
                'rgb(255, 0, 0)'   // Red for Decline
            ],
            data: y,
        }]
    };

    const config = {
        type: 'bar',
        data: data,
        options: { 
            maintainAspectRatio: false,            
            plugins: {
                legend: {
                    display: false
                        }
                    }
                }
                    };

        chartInstances[canvasID] = new Chart(ctx, config);
                    
    //     const myChart = new Chart(
    //     document.getElementById(canvasID),
    //     config
    // );

    const time_now = new Date();

    const formatted = new Intl.DateTimeFormat('en-GB', {
        // day: '2-digit',
        // month: 'short',
        // year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    }).format(time_now);

    document.getElementById(msgStsID).innerText = formatted;
    document.getElementById(bar1_val).innerText = y[0];
    document.getElementById(bar2_val).innerText = y[1];
}

async function loadTable_call(apiPATH,msgStsID) {
    document.getElementById(msgStsID).innerText = "Loading...";
    const response = await fetch(apiPATH);
    let data = await response.json();
    // console.log(data);

    data = data.map(item => ({
        ...item,
        strikePrice: Number(item.strikePrice),
        lastPrice: Number(item.lastPrice),
        pChange: Number(item.pChange)
        // openInterest: Number(item.openInterest)
    }));

    data.sort((a, b) => b.pChange - a.pChange);

    const tableBody = document.querySelector("#dataTable_call tbody");
    tableBody.innerHTML = "";

    data.forEach(item => {
        let row = tableBody.insertRow();
        row.insertCell(0).innerText = item.underlying;
        row.insertCell(1).innerText = item.strikePrice;
        row.insertCell(2).innerText = item.lastPrice;
        row.insertCell(3).innerText = item.pChange.toFixed(2);
        // row.insertCell(4).innerText = item.openInterest;
    });

    // Timestamp
    const formatted = new Intl.DateTimeFormat('en-GB', {
        // day: '2-digit',
        // month: 'short',
        // year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    }).format(new Date());

    document.getElementById(msgStsID).innerText = formatted;
    applyChgColoring_callTbl();
}

async function loadTable_put(apiPATH,msgStsID) {
    document.getElementById(msgStsID).innerText = "Loading...";
    const response = await fetch(apiPATH);
    let data = await response.json();
    // console.log(data);

    data = data.map(item => ({
        ...item,
        strikePrice: Number(item.strikePrice),
        lastPrice: Number(item.lastPrice),
        pChange: Number(item.pChange)
        // openInterest: Number(item.openInterest)
    }));

    data.sort((a, b) => b.pChange - a.pChange);

    const tableBody = document.querySelector("#dataTable_put tbody");
    tableBody.innerHTML = "";

    data.forEach(item => {
        let row = tableBody.insertRow();
        row.insertCell(0).innerText = item.underlying;
        row.insertCell(1).innerText = item.strikePrice;
        row.insertCell(2).innerText = item.lastPrice;
        row.insertCell(3).innerText = item.pChange.toFixed(2);
        // row.insertCell(4).innerText = item.openInterest;
    });

    // Timestamp
    const formatted = new Intl.DateTimeFormat('en-GB', {
        // day: '2-digit',
        // month: 'short',
        // year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    }).format(new Date());

    document.getElementById(msgStsID).innerText = formatted;
    await applyChgColoring_putTbl();
}

async function getOptionChainData_OI(apiPATH,canvasID,msgStsID)
{
    document.getElementById(msgStsID).innerText = "Loading...";
    const obj = await fetch(apiPATH);
    const optionChainData = await obj.json();
    
    const labels = optionChainData.map(d => d.StrikePrice);
    const callOI = optionChainData.map(d => d.CALL_OI);
    const putOI  = optionChainData.map(d => d.PUT_OI);
    populate_OI_chart(labels,callOI,putOI,canvasID,msgStsID)
}

function populate_OI_chart(labels, callOI, putOI, canvasID, msgStsID) {

    const ctx = document.getElementById(canvasID);

    if (chartInstances[canvasID]) {
        chartInstances[canvasID].destroy();
    }

    const data = {
        labels: labels,
        datasets: [
            {
                label: 'CALL OI',
                data: callOI,
                backgroundColor: 'rgb(255, 0, 0)'
            },
            {
                label: 'PUT OI',
                data: putOI,
                backgroundColor: 'rgb(72, 255, 0)' 
            }
        ]
    };

    const config = {
        type: 'bar',
        data: data,
        options: {
            responsive: true,
            indexAxis: 'y', // This flips the chart to horizontal bars
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                x: {
                    reverse:true,
                    title: {
                        display: true,
                        text: 'Strike Price'
                    }
                },
                y: {
                    reverse:true,
                    title: {
                        display: true,
                        text: 'Open Interest'
                    }
                }
            }
        }
    };

    chartInstances[canvasID] = new Chart(ctx, config);

    // Timestamp
    const formatted = new Intl.DateTimeFormat('en-GB', {
        // day: '2-digit',
        // month: 'short',
        // year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    }).format(new Date());

    document.getElementById(msgStsID).innerText = formatted;
}

async function getOptionChainData_ChgOI(apiPATH,canvasID,msgStsID)
{
    document.getElementById(msgStsID).innerText = "Loading...";
    const obj = await fetch(apiPATH);
    const optionChainData = await obj.json();
    
    const labels = optionChainData.map(d => d.StrikePrice);
    const callChgOI = optionChainData.map(d => d.CALL_ChgOI);
    const putChgOI  = optionChainData.map(d => d.PUT_ChgOI);
    const call_prem_values = optionChainData.map(d => d.CALL_PREM);
    const put_prem_values = optionChainData.map(d => d.PUT_PREM);
    populate_ChgOI_chart(labels,callChgOI,putChgOI,canvasID,msgStsID,call_prem_values,put_prem_values)
}

function populate_ChgOI_chart(labels, callChgOI, putChgOI, canvasID, msgStsID,call_prem_values,put_prem_values) {

    const ctx = document.getElementById(canvasID);

    if (chartInstances[canvasID]) {
        chartInstances[canvasID].destroy();
    }

    const data = {
        labels: labels,
        datasets: [
            {
                label: 'CALL ChgOI',
                data: callChgOI,
                backgroundColor: 'rgb(255, 0, 0)' 
            },
            {
                label: 'PUT ChgOI',
                data: putChgOI,
                backgroundColor: 'rgb(122, 255, 99)'
            }
        ]
    };

    const config = {
        type: 'bar',
        data: data,
        options: {
            responsive: true,
            indexAxis: 'y', // This flips the chart to horizontal bars  
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                x: {
                    reverse:true,
                    title: {
                        display: true,
                        text: 'Strike Price'
                    }
                },
                y: {
                    reverse:true,
                    title: {
                        display: true,
                        text: 'Open Interest'
                    }
                }
            }
        }
    };

    chartInstances[canvasID] = new Chart(ctx, config);

    // Timestamp
    const formatted = new Intl.DateTimeFormat('en-GB', {
        // day: '2-digit',
        // month: 'short',
        // year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    }).format(new Date());

    document.getElementById(msgStsID).innerText = formatted;
    // document.getElementById('cePREM_1').innerText=call_prem_values[0];
    // document.getElementById('cePREM_2').innerText=call_prem_values[1];
    // document.getElementById('cePREM_3').innerText=call_prem_values[2];
    // document.getElementById('cePREM_4').innerText=call_prem_values[3];
    // document.getElementById('cePREM_5').innerText=call_prem_values[4];
    // document.getElementById('cePREM_6').innerText=call_prem_values[5];
    // document.getElementById('cePREM_7').innerText=call_prem_values[6];
    // document.getElementById('cePREM_8').innerText=call_prem_values[7];
    // document.getElementById('cePREM_9').innerText=call_prem_values[8];
    // document.getElementById('cePREM_10').innerText=call_prem_values[9];
    // document.getElementById('cePREM_11').innerText=call_prem_values[10];
    // document.getElementById('cePREM_12').innerText=call_prem_values[11];
    // document.getElementById('cePREM_13').innerText=call_prem_values[12];
    // document.getElementById('cePREM_14').innerText=call_prem_values[13];
    // document.getElementById('cePREM_15').innerText=call_prem_values[14];
    // document.getElementById('cePREM_16').innerText=call_prem_values[15];
    // document.getElementById('cePREM_17').innerText=call_prem_values[16];
    // document.getElementById('cePREM_18').innerText=call_prem_values[17];
    // document.getElementById('cePREM_19').innerText=call_prem_values[18];
    // document.getElementById('cePREM_20').innerText=call_prem_values[19];

    // document.getElementById('pePREM_1').innerText=put_prem_values[0];
    // document.getElementById('pePREM_2').innerText=put_prem_values[1];
    // document.getElementById('pePREM_3').innerText=put_prem_values[2];
    // document.getElementById('pePREM_4').innerText=put_prem_values[3];
    // document.getElementById('pePREM_5').innerText=put_prem_values[4];
    // document.getElementById('pePREM_6').innerText=put_prem_values[5];
    // document.getElementById('pePREM_7').innerText=put_prem_values[6];
    // document.getElementById('pePREM_8').innerText=put_prem_values[7];
    // document.getElementById('pePREM_9').innerText=put_prem_values[8];
    // document.getElementById('pePREM_10').innerText=put_prem_values[9];
    // document.getElementById('pePREM_11').innerText=put_prem_values[10];
    // document.getElementById('pePREM_12').innerText=put_prem_values[11];
    // document.getElementById('pePREM_13').innerText=put_prem_values[12];
    // document.getElementById('pePREM_14').innerText=put_prem_values[13];
    // document.getElementById('pePREM_15').innerText=put_prem_values[14];
    // document.getElementById('pePREM_16').innerText=put_prem_values[15];
    // document.getElementById('pePREM_17').innerText=put_prem_values[16];
    // document.getElementById('pePREM_18').innerText=put_prem_values[17];
    // document.getElementById('pePREM_19').innerText=put_prem_values[18];
    // document.getElementById('pePREM_20').innerText=put_prem_values[19];    
}

// Call ChgOI & Put ChgOI (SHARE%)
// ===============================
async function getChgOI_timely_Data_SHAREPERCT(apiPATH, canvasID, msgStsID) { 
    let n_time = new Date(); 
    console.log("ChgOI Share% Fetching: " + n_time); 
    document.getElementById(msgStsID).innerText = "Loading..."; 
    
    const obj = await fetch(apiPATH); 
    const optionChainData = await obj.json(); 
    
    const labels = optionChainData.map(d => d.Time); 
    const callChgOI = optionChainData.map(d => d.CALL_ChgOI); 
    const putChgOI = optionChainData.map(d => d.PUT_ChgOI); 
    
    // FIX: Map through the array items to calculate percentages individually
    const call_sharePerct = optionChainData.map(d => {
        const total = d.CALL_ChgOI + d.PUT_ChgOI;
        // Avoid division by zero if total is 0
        return total === 0 ? 0 : (d.CALL_ChgOI / total) * 100;
    });

    const put_sharePerct = optionChainData.map(d => {
        const total = d.CALL_ChgOI + d.PUT_ChgOI;
        // Avoid division by zero if total is 0
        return total === 0 ? 0 : (d.PUT_ChgOI / total) * 100;
    });

    // console.log('Call Share% Array:', call_sharePerct); 
    // console.log('Put Share% Array:', put_sharePerct); 
    
    populate_ChgOI_TimelyData_chart_sharePerct(labels, call_sharePerct, put_sharePerct, canvasID, msgStsID); 
}


function populate_ChgOI_TimelyData_chart_sharePerct(labels, call_sharePerct,put_sharePerct,canvasID, msgStsID) {

    const ctx = document.getElementById(canvasID);

    if (chartInstances[canvasID]) {
        chartInstances[canvasID].destroy();
    }

    const data = {
        labels: labels,
        datasets: [
            {
                label: 'CALL ChgOI Share%',
                data: call_sharePerct,
                borderColor: 'rgb(255, 0, 0)',
                backgroundColor: 'rgb(255, 0, 0)',
                tension: 0.3,
                fill: false,
                pointRadius: 3
            },
            {
                label: 'PUT ChgOI Share%',
                data: put_sharePerct,
                borderColor: 'rgb(122, 255, 99)',
                backgroundColor: 'rgb(122, 255, 99)',
                tension: 0.3,
                fill: false,
                pointRadius: 3
            }      
        ]
    };


    const config = {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Time'
                    },
                    ticks:{
                        maxRotation: 45,
                        minRotation: 45,
                        color: '#e9d7d7'
                    },
                    grid:{
                        color: 'rgba(255,255,255,0.15)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'ChgOIShare%'
                    },
                    ticks:{
                        color: '#e9d7d7'
                    },
                    grid:{
                        color: 'rgba(255,255,255,0.15)'
                    }                    
                }
            }
        }
    };

    chartInstances[canvasID] = new Chart(ctx, config);

    // Timestamp
    const formatted = new Intl.DateTimeFormat('en-GB', {
        // day: '2-digit',
        // month: 'short',
        // year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    }).format(new Date());

    document.getElementById(msgStsID).innerText = formatted;
}


// NIFTY50 STOCKS - BUY/SELL TREND
// async function nifty50_Stocs_BSTrend_jsFunc(apiPATH,canvasID,msgStsID)
// {
//     let n_time = new Date()
//     console.log("Fetching Nift50 BS Stocks Count: " + n_time);
//     document.getElementById(msgStsID).innerText = "Loading...";
//     const obj = await fetch(apiPATH);
//     const optionChainData = await obj.json();
    
//     const labels = optionChainData.map(d => d.Time);
//     const buyCount = optionChainData.map(d => d.BuyCount);
//     const sellCount  = optionChainData.map(d => d.SellCount);
//     populate_nifty50_Stocs_BSTrend(labels,buyCount,sellCount,canvasID,msgStsID)
// }

// function populate_nifty50_Stocs_BSTrend(labels, buyCount,sellCount, canvasID, msgStsID) {

//     const ctx = document.getElementById(canvasID);

//     if (chartInstances[canvasID]) {
//         chartInstances[canvasID].destroy();
//     }

//     const data = {
//         labels: labels,
//         datasets: [
//             {
//                 label: 'Buy Count',
//                 data: buyCount,
//                 borderColor: 'rgb(122, 255, 99)',
//                 backgroundColor: 'rgb(122, 255, 99)',
//                 tension: 0.3,
//                 fill: false,
//                 pointRadius: 3
//             },
//             {
//                 label: 'Sell Count',
//                 data: sellCount,
//                 borderColor: 'rgb(255, 0, 0)',
//                 backgroundColor: 'rgb(255, 0, 0)',
//                 tension: 0.3,
//                 fill: false,
//                 pointRadius: 3
//             }
//         ]
//     };


//     const config = {
//         type: 'line',
//         data: data,
//         options: {
//             responsive: true,
//             maintainAspectRatio: false,
//             plugins: {
//                 legend: {
//                     display: false
//                 },
//                 tooltip: {
//                     mode: 'index',
//                     intersect: false
//                 }
//             },
//             scales: {
//                 x: {
//                     title: {
//                         display: true,
//                         text: 'Time'
//                     },
//                     ticks:{
//                         maxRotation: 45,
//                         minRotation: 45,
//                         color: '#e9d7d7'
//                     },
//                     grid:{
//                         color: 'rgba(255,255,255,0.15)'
//                     }
//                 },
//                 y: {
//                     title: {
//                         display: true,
//                         text: 'ChgOI'
//                     },
//                     ticks:{
//                         color: '#e9d7d7'
//                     },
//                     grid:{
//                         color: 'rgba(255,255,255,0.15)'
//                     }                    
//                 }
//             }
//         }
//     };

//     chartInstances[canvasID] = new Chart(ctx, config);

//     // Timestamp
//     const formatted = new Intl.DateTimeFormat('en-GB', {
//         // day: '2-digit',
//         // month: 'short',
//         // year: 'numeric',
//         hour: '2-digit',
//         minute: '2-digit',
//         hour12: true
//     }).format(new Date());

//     document.getElementById(msgStsID).innerText = formatted;
// }

async function getChgOI_timely_Data_TOTAL(apiPATH,canvasID,msgStsID)
{
    let n_time = new Date()
    console.log("TOT ChgOI Fetching: " + n_time);
    document.getElementById(msgStsID).innerText = "Loading...";
    const obj = await fetch(apiPATH);
    const optionChainData = await obj.json();
    
    const labels = optionChainData.map(d => d.Time);
    const callChgOI = optionChainData.map(d => d.CALL_ChgOI);
    const putChgOI  = optionChainData.map(d => d.PUT_ChgOI);
    const callTOT  = optionChainData.map(d => d.CALL_TotOI);
    const putTOT  = optionChainData.map(d => d.PUT_TotOI);
    const callNearestChgOI  = optionChainData.map(d => d.CALL_CHGOI_NEAREST);
    const putNearestChgOI  = optionChainData.map(d => d.PUT_CHGOI_NEAREST);
    populate_ChgOI_TimelyData_chart_TOTAL(labels,callChgOI,putChgOI,callNearestChgOI, putNearestChgOI,callTOT,putTOT,canvasID,msgStsID)
}

function populate_ChgOI_TimelyData_chart_TOTAL(labels, callChgOI, putChgOI,callNearestChgOI, putNearestChgOI,callTOT,putTOT,canvasID, msgStsID) {

    const ctx = document.getElementById(canvasID);

    if (chartInstances[canvasID]) {
        chartInstances[canvasID].destroy();
    }

    const data = {
        labels: labels,
        datasets: [
            {
                label: 'CALL ChgOI',
                data: callChgOI,
                borderColor: 'rgb(255, 0, 0)',
                backgroundColor: 'rgb(255, 0, 0)',
                tension: 0.3,
                fill: false,
                pointRadius: 3
            },
            {
                label: 'PUT ChgOI',
                data: putChgOI,
                borderColor: 'rgb(122, 255, 99)',
                backgroundColor: 'rgb(122, 255, 99)',
                tension: 0.3,
                fill: false,
                pointRadius: 3
            }
            // {
            //     label: 'CALL ChgOI Nearest',
            //     data: callNearestChgOI,
            //     borderColor: 'rgb(155, 6, 6)',
            //     backgroundColor: 'rgb(155, 6, 6)',
            //     tension: 0.5,
            //     fill: false,
            //     pointRadius: 1
            // },
            // {
            //     label: 'PUT ChgOI Nearest',
            //     data: putNearestChgOI,
            //     borderColor: 'rgb(25, 161, 1)',
            //     backgroundColor: 'rgb(25, 161, 1)',
            //     tension: 0.5,
            //     fill: false,
            //     pointRadius: 1
            // },
            // {
            //     label: 'CALL TOTOI',
            //     data: callTOT,
            //     borderColor: 'rgb(232, 71, 71)',
            //     backgroundColor: 'rgb(155, 6, 6)',
            //     tension: 0.5,
            //     fill: false,
            //     pointRadius: 1
            // },
            // {
            //     label: 'PUT TOTOI',
            //     data: putTOT,
            //     borderColor: 'rgb(117, 207, 101)',
            //     backgroundColor: 'rgb(25, 161, 1)',
            //     tension: 0.5,
            //     fill: false,
            //     pointRadius: 1
            // }                        
        ]
    };


    const config = {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Time'
                    },
                    ticks:{
                        maxRotation: 45,
                        minRotation: 45,
                        color: '#e9d7d7'
                    },
                    grid:{
                        color: 'rgba(255,255,255,0.15)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'ChgOI'
                    },
                    ticks:{
                        color: '#e9d7d7'
                    },
                    grid:{
                        color: 'rgba(255,255,255,0.15)'
                    }                    
                }
            }
        }
    };

    chartInstances[canvasID] = new Chart(ctx, config);

    // Timestamp
    const formatted = new Intl.DateTimeFormat('en-GB', {
        // day: '2-digit',
        // month: 'short',
        // year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    }).format(new Date());

    document.getElementById(msgStsID).innerText = formatted;
}

async function getChgOI_timely_Data_FULL(apiPATH,canvasID,msgStsID)
{
    let n_time = new Date()
    console.log("Full ChgOI Fetching: " + n_time);
    document.getElementById(msgStsID).innerText = "Loading...";
    const obj = await fetch(apiPATH);
    const optionChainData = await obj.json();
    // console.log(optionChainData);
    
    const labels = optionChainData.map(d => d.TS);
    const callChgOI = optionChainData.map(d => d.CALL_ChgOI);
    const putChgOI  = optionChainData.map(d => d.PUT_ChgOI);

    // Mapping 6 additional datasets (Update keys to match your JSON)
    const ce_chgoi_prev01 = optionChainData.map(d => d.CALL_ChgOI_PREV01);
    const pe_chgoi_prev01 = optionChainData.map(d => d.PUT_ChgOI_PREV01);
    const ce_chgoi_next01 = optionChainData.map(d => d.CALL_ChgOI_NEXT01);
    const pe_chgoi_next01 = optionChainData.map(d => d.PUT_ChgOI_NEXT01);

    const ce_chgoi_prev02 = optionChainData.map(d => d.CALL_ChgOI_PREV02);
    const pe_chgoi_prev02 = optionChainData.map(d => d.PUT_ChgOI_PREV02);
    const ce_chgoi_next02 = optionChainData.map(d => d.CALL_ChgOI_NEXT02);
    const pe_chgoi_next02 = optionChainData.map(d => d.PUT_ChgOI_NEXT02);    

    populate_ChgOI_TimelyData_chart_FULL(labels,callChgOI,putChgOI,
        ce_chgoi_prev01,pe_chgoi_prev01,ce_chgoi_next01,pe_chgoi_next01,
        ce_chgoi_prev02,pe_chgoi_prev02,ce_chgoi_next02,pe_chgoi_next02,
        canvasID,msgStsID)
}

function populate_ChgOI_TimelyData_chart_FULL(labels, callChgOI, putChgOI,
    ce_chgoi_prev01,pe_chgoi_prev01,ce_chgoi_next01,pe_chgoi_next01,
    ce_chgoi_prev02,pe_chgoi_prev02,ce_chgoi_next02,pe_chgoi_next02,
    canvasID, msgStsID) {

    const ctx = document.getElementById(canvasID);

    if (chartInstances[canvasID]) {
        chartInstances[canvasID].destroy();
    }

    const data = {
        labels: labels,
        datasets: [
            {
                label: 'CALL ChgOI',
                data: callChgOI,
                borderColor: 'rgb(255, 0, 0)',
                backgroundColor: 'rgb(255, 0, 0)',
                borderWidth:3,
                tension: 0.3,
                fill: false,
                pointRadius: 3
            },
            {
                label: 'PUT ChgOI',
                data: putChgOI,
                borderColor: 'rgb(38, 255, 0)',
                backgroundColor: 'rgb(38, 255, 0)',
                borderWidth:3,
                tension: 0.3,
                fill: false,
                pointRadius: 3
            }
            // {
            //     label: 'CALL ChgOI_PREV-01',
            //     data: ce_chgoi_prev01,
            //     borderColor: 'rgb(207, 115, 87)',
            //     backgroundColor: 'rgb(207, 115, 87)',
            //     borderWidth:1,
            //     tension: 0.3,
            //     fill: false,
            //     pointRadius: 1
            // },
            // {
            //     label: 'PUT ChgOI_PREV-01',
            //     data: pe_chgoi_prev01,
            //     borderColor: 'rgb(176, 204, 112)',
            //     backgroundColor: 'rgb(176, 204, 112)',
            //     borderWidth:1,
            //     tension: 0.3,
            //     fill: false,
            //     pointRadius: 1
            // },
            // {
            //     label: 'CALL ChgOI_NEXT-01',
            //     data: ce_chgoi_next01,
            //     borderColor: 'rgb(255, 0, 221)',
            //     backgroundColor: 'rgb(255, 0, 221)',
            //     borderWidth:2,
            //     tension: 0.3,
            //     fill: false,
            //     pointRadius: 1
            // },
            // {
            //     label: 'PUT ChgOI_NEXT-01',
            //     data: pe_chgoi_next01,
            //     borderColor: 'rgb(251, 255, 0)',
            //     backgroundColor: 'rgb(251, 255, 0)',
            //     borderWidth:2,
            //     tension: 0.3,
            //     fill: false,
            //     pointRadius: 1
            // }          
        ]
    };


    const config = {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Time'
                    },
                    ticks:{
                        maxRotation: 45,
                        minRotation: 45
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'ChgOI'
                    }
                }
            }
        }
    };

    chartInstances[canvasID] = new Chart(ctx, config);

    // Timestamp
    const formatted = new Intl.DateTimeFormat('en-GB', {
        // day: '2-digit',
        // month: 'short',
        // year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    }).format(new Date());

    document.getElementById(msgStsID).innerText = formatted;
}


// // POWER CHART
// async function powerStrikePrice_func(apiPATH, canvasID, msgStsID)
// {
//     let n_time = new Date();
//     console.log("Full ChgOI Fetching: " + n_time);

//     document.getElementById(msgStsID).innerText = "Loading...";

//     const obj = await fetch(apiPATH);
//     const optionChainData = await obj.json();

//     const labels = optionChainData.map(d => d.TS);

//     const callChgOI = optionChainData.map(d => d.CALL_ChgOI);
//     const putChgOI  = optionChainData.map(d => d.PUT_ChgOI);

//     // -------------------------
//     // Calculate Change %
//     // -------------------------
//     const callChgPct = [];
//     const putChgPct = [];

//     for(let i = 0; i < optionChainData.length; i++)
//     {
//         if(i === 0)
//         {
//             callChgPct.push(0);
//             putChgPct.push(0);
//             continue;
//         }

//         const lastCall = callChgOI[i - 1];
//         const currCall = callChgOI[i];

//         const lastPut = putChgOI[i - 1];
//         const currPut = putChgOI[i];

//         callChgPct.push(
//             lastCall !== 0
//                 ? -((lastCall - currCall) / lastCall) * 100
//                 : 0
//         );

//         putChgPct.push(
//             lastPut !== 0
//                 ? -((lastPut - currPut) / lastPut) * 100
//                 : 0
//         );
//     }

//     populate_PowerStrikePriceChart(
//         labels,
//         callChgPct,
//         putChgPct,
//         canvasID,
//         msgStsID
//     );
// }

// function populate_PowerStrikePriceChart(labels,callChgPct,putChgPct,canvasID,msgStsID)
// {
//     const ctx = document.getElementById(canvasID);

//     if (chartInstances[canvasID]) {
//         chartInstances[canvasID].destroy();
//     }

//     const data = {
//         labels: labels,
//         datasets: [
//             {
//                 label: 'CALL ChgOI %',
//                 data: callChgPct,
//                 borderColor: 'rgb(255, 0, 0)',
//                 backgroundColor: 'rgb(255, 0, 0)',
//                 borderWidth:3,
//                 tension: 0.3,
//                 fill: false,
//                 pointRadius: 3
//             },
//             {
//                 label: 'PUT ChgOI %',
//                 data: putChgPct,
//                 borderColor: 'rgb(38, 255, 0)',
//                 backgroundColor: 'rgb(38, 255, 0)',
//                 borderWidth:3,
//                 tension: 0.3,
//                 fill: false,
//                 pointRadius: 3
//             }
//         ]
//     };


//     const config = {
//         type: 'line',
//         data: data,
//         options: {
//             responsive: true,
//             maintainAspectRatio: false,
//             plugins: {
//                 legend: {
//                     display: true
//                 },
//                 tooltip: {
//                     mode: 'index',
//                     intersect: false
//                 }
//             },
//             scales: {
//                 x: {
//                     title: {
//                         display: true,
//                         text: 'Time'
//                     },
//                     ticks:{
//                         maxRotation: 45,
//                         minRotation: 45
//                     }
//                 },
//                 y: {
//                     title: {
//                         display: true,
//                         text: 'ChgOI'
//                     }
//                 }
//             }
//         }
//     };

//     chartInstances[canvasID] = new Chart(ctx, config);

//     // Timestamp
//     const formatted = new Intl.DateTimeFormat('en-GB', {
//         // day: '2-digit',
//         // month: 'short',
//         // year: 'numeric',
//         hour: '2-digit',
//         minute: '2-digit',
//         hour12: true
//     }).format(new Date());

//     document.getElementById(msgStsID).innerText = formatted;
// }


function chgOI_timely_fetch_TOTAL() {

    // Prevent multiple intervals
    if (chgOIInterval_TOTAL !== null) return;

    chgOIInterval_TOTAL = setInterval(function () {
        getChgOI_timely_Data_TOTAL(
            'getChgOITimeSeriesData_TOTAL',
            'chgOI_timelydata_TOTAL',
            'msg-sts_09'
        );
    }, 60000);
}

// function nifty50_BScount_timely_fetch() {

//     // Prevent multiple intervals
//     if (nifty50_BS_Interval_TOTAL !== null) return;

//     nifty50_BS_Interval_TOTAL = setInterval(function () {
//         nifty50_Stocs_BSTrend_jsFunc(
//             'nifty50_StocksBuySell_Count',
//             'nifty50_Stocs_BSTrend_canvas',
//             'msg-sts_05'
//         );
//     }, 60000);
// }

function chgOI_timely_fetch_FULL() {

    // Prevent multiple intervals
    if (chgOIInterval_FULL !== null) return;

    chgOIInterval_FULL = setInterval(function () {
        getChgOI_timely_Data_FULL(
            'getChgOITimeSeriesData_FULL',
            'chgOI_timelydata_FULL',
            'msg-sts_06'
        );
    }, 60000);
}

function chgOI_eachStrikePrice() {

    // Prevent multiple intervals
    if (chgOIInterval_EACHSTRIKE !== null) return;

    chgOIInterval_EACHSTRIKE = setInterval(function () {
        getOptionChainData_ChgOI(
            'getOptionChainData',
            'chgoi_chart',
            'msg-sts_07'
        );
    }, 60000);
}

function TOTALOI_eachStrikePrice() {

    // Prevent multiple intervals
    if (TOT_OIInterval_EACHSTRIKE !== null) return;

    TOT_OIInterval_EACHSTRIKE = setInterval(function () {
        getOptionChainData_OI(
            'getOptionChainData',
            'oi_chart',
            'msg-sts_08'
        );
    }, 60000);
}


// function refresh_callStrikePrices_Table() {

//     // Prevent multiple intervals
//     if (ceTable_forEachStrikePrices !== null) return;

//     ceTable_forEachStrikePrices = setInterval(function () {
//         loadCallOITable(
//             'ce_Table_timeSeries',
//             'call_ChangeOI_timeSeries_Table',
//             'msg-sts_04'
//         );
//     }, 60000);
//     // formatOITable('call_ChangeOI_timeSeries_Table');
// }

// function refresh_putStrikePrices_Table() {

//     // Prevent multiple intervals
//     if (peTable_forEachStrikePrices !== null) return;

//     peTable_forEachStrikePrices = setInterval(function () {
//         loadPutOITable(
//             'pe_Table_timeSeries',
//             'put_ChangeOI_timeSeries_Table',
//             'msg-sts_03'
//         );
//     }, 60000);
//     // formatOITable('call_ChangeOI_timeSeries_Table');
// }


// function refresh_powerStrikePrice_chart() {

//     // Prevent multiple intervals
//     if (power_StrikePrices !== null) return;

//     power_StrikePrices = setInterval(function () {
//         powerStrikePrice_func(
//             'getChgOITimeSeriesData_FULL',
//             'particularStrikePOWER',            
//             'msg-sts_02'
//         );
//     }, 60000);
//     // formatOITable('call_ChangeOI_timeSeries_Table');
// }

// function refresh_CEPE_remarkTbl() {

//     // Prevent multiple intervals
//     if (cepe_RemarkSignal !== null) return;

//     cepe_RemarkSignal = setInterval(function () {
//         load_CEPE_remarkTable(
//             'cepe_Signal_table_timeseries',
//             'cepeSIGNAL_HTML_TABLE',
//             'msg-sts_01'
//         );
//     }, 60000);
//     // formatOITable('call_ChangeOI_timeSeries_Table');
// }

function refresh_CEPE_SHAREPERCENTAGE() {

    // Prevent multiple intervals
    if (chgOI_SharePercentage !== null) return;

    chgOI_SharePercentage = setInterval(function () {
        getChgOI_timely_Data_SHAREPERCT(
            'getChgOITimeSeriesData_SHAREPERCT',
            'chgOI_sharePercentage',
            'msg-sts_02'
        );
    }, 60000);
    // formatOITable('call_ChangeOI_timeSeries_Table');
}

function applyChgColoring_callTbl() {
    document.querySelectorAll("#dataTable_call tbody tr").forEach(row => {
        const cell = row.cells[3];
        const val = parseFloat(cell.textContent);

        if (val > 100) {
            cell.classList.add("chg-high");
        } else {
            cell.classList.remove("chg-high");
        }
    });
}

function applyChgColoring_putTbl() {
    document.querySelectorAll("#dataTable_put tbody tr").forEach(row => {
        const cell = row.cells[3];
        const val = parseFloat(cell.textContent);

        if (val > 100) {
            cell.classList.add("chg-high");
        } else {
            cell.classList.remove("chg-high");
        }
    });
}


async function selectedStrikPriceAPI_func() {
    const obj = await fetch('selectedStrikPriceAPI');
    const data = await obj.json();
    console.log('Selected Price Read API' + data)
    const strikeBox = document.getElementById('particularStrikePrice');
    strikeBox.value = data;
}

async function loadCallOITable(apiPath, divID, msgStsID) {
    try {
        let n_time = new Date();
        console.log(`Fetching CALL_ChgOI as StrikePrice Table: ${n_time}`);

        if (msgStsID) {
            document.getElementById(msgStsID).innerText = "Loading...";
        }

        const response = await fetch(apiPath);
        const html = await response.text();
        // console.log('testing HTML table fetching...')
        // console.log(html);

        document.getElementById(divID).innerHTML = html;
        
        // Move to latest timestamp column
        let container = document.getElementById(divID);
        container.scrollLeft = container.scrollWidth;


        // APPLY COLORS AFTER TABLE IS RENDERED
        format_CallOITable(divID);


        if (msgStsID) {
            // Timestamp
            const formatted = new Intl.DateTimeFormat('en-GB', {
                // day: '2-digit',
                // month: 'short',
                // year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            }).format(new Date());
            document.getElementById(msgStsID).innerText = formatted;
        }

    } catch (error) {
        console.error(error);

        if (msgStsID) {
            document.getElementById(msgStsID).innerText = "Error";
        }
    }
}

async function loadPutOITable(apiPath, divID, msgStsID) {
    try {
        let n_time = new Date();
        console.log(`Fetching PUT_ChgOI as StrikePrice Table: ${n_time}`);

        if (msgStsID) {
            document.getElementById(msgStsID).innerText = "Loading...";
        }

        const response = await fetch(apiPath);
        const html = await response.text();

        document.getElementById(divID).innerHTML = html;
        
        // Move to latest timestamp column
        let container = document.getElementById(divID);
        container.scrollLeft = container.scrollWidth;


        // APPLY COLORS AFTER TABLE IS RENDERED
        format_PutOITable(divID);


        if (msgStsID) {
            // Timestamp
            const formatted = new Intl.DateTimeFormat('en-GB', {
                // day: '2-digit',
                // month: 'short',
                // year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            }).format(new Date());
            document.getElementById(msgStsID).innerText = formatted;
        }

    } catch (error) {
        console.error(error);

        if (msgStsID) {
            document.getElementById(msgStsID).innerText = "Error";
        }
    }
}

async function load_CEPE_remarkTable(apiPath, divID, msgStsID) {
    try {
        let n_time = new Date();
        console.log(`Fetching CEPE BUY-SELL Remark Table: ${n_time}`);

        if (msgStsID) {
            document.getElementById(msgStsID).innerText = "Loading...";
        }

        const response = await fetch(apiPath);
        const html = await response.text();

        document.getElementById(divID).innerHTML = html;
        
        // Move to latest timestamp column
        let container = document.getElementById(divID);
        container.scrollLeft = container.scrollWidth;


        // APPLY COLORS AFTER TABLE IS RENDERED
        format_CEPE_SignalTable(divID);


        if (msgStsID) {
            // Timestamp
            const formatted = new Intl.DateTimeFormat('en-GB', {
                // day: '2-digit',
                // month: 'short',
                // year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            }).format(new Date());
            document.getElementById(msgStsID).innerText = formatted;
        }

    } catch (error) {
        console.error(error);

        if (msgStsID) {
            document.getElementById(msgStsID).innerText = "Error";
        }
    }
}

function format_CallOITable(tableDivID) {

    let table = document.querySelector(
        `#${tableDivID} table`
    );

    if (!table) return;

    let rows = table.querySelectorAll("tbody tr");

    rows.forEach((row, rowIndex) => {

        let cells = row.querySelectorAll("td");

        cells.forEach((cell, colIndex) => {

            // Skip StrikePrice column
            if (colIndex === 0) return;

            let value = parseFloat(
                cell.innerText.replace(/,/g, "")
            );

            if (isNaN(value)) return;

            if (value > 0) {

                cell.style.backgroundColor = "#ff4d4d";  // Red
                cell.style.color = "white";

            }
            else if (value < 0) {

                cell.style.backgroundColor = "#00b050";  // Green
                cell.style.color = "white";

            }
            else {

                cell.style.backgroundColor = "#17c0d6";  // Gray
                cell.style.color = "white";

            }

        });


        // Highlight 10th row
        if (rows.length >= 3) {

            // rows[9].style.backgroundColor = "yellow";
            rows[2].style.fontWeight = "bold";
            rows[2].style.fontSize = "20px";

        }

        // Highlight only first column of 10th row
        if (rowIndex === 2) {

            let firstCell =
                row.querySelector("td:first-child");

            if (firstCell) {

                firstCell.style.backgroundColor =
                    "#ffcc00";

                firstCell.style.color = "#000000";
                firstCell.style.fontWeight = "bold";
                firstCell.style.fontSize = "14px";

            }

        }

    });

}

function format_PutOITable(tableDivID) {

    let table = document.querySelector(
        `#${tableDivID} table`
    );

    if (!table) return;

    let rows = table.querySelectorAll("tbody tr");

    rows.forEach((row, rowIndex) => {

        let cells = row.querySelectorAll("td");

        cells.forEach((cell, colIndex) => {

            // Skip StrikePrice column
            if (colIndex === 0) return;

            let value = parseFloat(
                cell.innerText.replace(/,/g, "")
            );

            if (isNaN(value)) return;

            if (value > 0) {

                cell.style.backgroundColor = "#00b050";  // Green
                cell.style.color = "white";

            }
            else if (value < 0) {

                cell.style.backgroundColor = "#ff4d4d";  // Red
                cell.style.color = "white";

            }
            else {

                cell.style.backgroundColor = "#17c0d6";  // Gray
                cell.style.color = "white";

            }

        });


        // Highlight 10th row
        if (rows.length >= 3) {

            // rows[9].style.backgroundColor = "yellow";
            rows[2].style.fontWeight = "bold";
            rows[2].style.fontSize = "20px";

        }

        // Highlight only first column of 10th row
        if (rowIndex === 2) {

            let firstCell =
                row.querySelector("td:first-child");

            if (firstCell) {

                firstCell.style.backgroundColor =
                    "#ffcc00";

                firstCell.style.color = "#000000";
                firstCell.style.fontWeight = "bold";
                firstCell.style.fontSize = "14px";

            }

        }

    });

}

function format_CEPE_SignalTable(tableDivID) {

    let table = document.querySelector(
        `#${tableDivID} table`
    );

    if (!table) return;

    let rows = table.querySelectorAll("tbody tr");

    rows.forEach((row, rowIndex) => {

        let cells = row.querySelectorAll("td");

        cells.forEach((cell, colIndex) => {

            // Skip StrikePrice column
            if (colIndex === 0) return;

            let value = cell.innerText
                .trim()
                .toUpperCase();

            if (value === "B") {

                cell.style.backgroundColor = "#00b050"; // Green
                cell.style.color = "white";
                cell.style.fontWeight = "bold";

            }
            else if (value === "S") {

                cell.style.backgroundColor = "#ff4d4d"; // Red
                cell.style.color = "white";
                cell.style.fontWeight = "bold";

            }
            else if (value === "C") {

                cell.style.backgroundColor = "#808080"; // Gray
                cell.style.color = "white";
                cell.style.fontWeight = "bold";

            }

        });

        // Highlight entire 10th row font
        if (rows.length >= 3) {

            rows[2].style.fontWeight = "bold";
            rows[2].style.fontSize = "20px";

        }

        // Highlight first column of 10th row only
        if (rowIndex === 2) {

            let firstCell =
                row.querySelector("td:first-child");

            if (firstCell) {

                firstCell.style.backgroundColor =
                    "#ffcc00";

                firstCell.style.color = "#000000";
                firstCell.style.fontWeight = "bold";
                firstCell.style.fontSize = "14px";

            }

        }

    });

}