let chgOIInterval_FULL = null;
let chgOIInterval_TOTAL = null;
const chartInstances = {};


// updateChart('nifty50__activedecline','nifty-activedecline-chart','msg-sts_01','msg-sts_01_bar1','msg-sts_01_bar2');
// updateChart('nifty50__gainerslosers','nifty-gainerslosers-chart','msg-sts_02','msg-sts_02_bar1','msg-sts_02_bar2');
// updateChart('fno__activedecline','fno-activedecline-chart','msg-sts_03','msg-sts_03_bar1','msg-sts_03_bar2');
// updateChart('fno__gainerslosers','fno-gainerslosers-chart','msg-sts_04','msg-sts_04_bar1','msg-sts_04_bar2');
loadTable_call('most_active_index_call','msg-sts_10');
loadTable_put('most_active_index_put','msg-sts_11');
// getOptionChainData_OI('getOptionChainData','oi_chart','msg-sts_08');
getOptionChainData_ChgOI('getOptionChainData','chgoi_chart','msg-sts_07');
getChgOI_timely_Data_TOTAL('getChgOITimeSeriesData_TOTAL','chgOI_timelydata_TOTAL','msg-sts_09');
getChgOI_timely_Data_FULL('getChgOITimeSeriesData_FULL','chgOI_timelydata_FULL','msg-sts_06');
chgOI_timely_fetch_TOTAL();
chgOI_timely_fetch_FULL();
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
                        text: 'Strike Price'
                    }
                },
                y: {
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
                        text: 'Strike Price'
                    }
                },
                y: {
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
    document.getElementById('cePREM_1').innerText=call_prem_values[0];
    document.getElementById('cePREM_2').innerText=call_prem_values[1];
    document.getElementById('cePREM_3').innerText=call_prem_values[2];
    document.getElementById('cePREM_4').innerText=call_prem_values[3];
    document.getElementById('cePREM_5').innerText=call_prem_values[4];
    document.getElementById('cePREM_6').innerText=call_prem_values[5];
    document.getElementById('cePREM_7').innerText=call_prem_values[6];
    document.getElementById('cePREM_8').innerText=call_prem_values[7];
    document.getElementById('cePREM_9').innerText=call_prem_values[8];
    document.getElementById('cePREM_10').innerText=call_prem_values[9];
    document.getElementById('cePREM_11').innerText=call_prem_values[10];
    document.getElementById('cePREM_12').innerText=call_prem_values[11];
    document.getElementById('cePREM_13').innerText=call_prem_values[12];
    document.getElementById('cePREM_14').innerText=call_prem_values[13];
    document.getElementById('cePREM_15').innerText=call_prem_values[14];
    document.getElementById('cePREM_16').innerText=call_prem_values[15];
    document.getElementById('cePREM_17').innerText=call_prem_values[16];
    document.getElementById('cePREM_18').innerText=call_prem_values[17];
    document.getElementById('cePREM_19').innerText=call_prem_values[18];
    document.getElementById('cePREM_20').innerText=call_prem_values[19];

    document.getElementById('pePREM_1').innerText=put_prem_values[0];
    document.getElementById('pePREM_2').innerText=put_prem_values[1];
    document.getElementById('pePREM_3').innerText=put_prem_values[2];
    document.getElementById('pePREM_4').innerText=put_prem_values[3];
    document.getElementById('pePREM_5').innerText=put_prem_values[4];
    document.getElementById('pePREM_6').innerText=put_prem_values[5];
    document.getElementById('pePREM_7').innerText=put_prem_values[6];
    document.getElementById('pePREM_8').innerText=put_prem_values[7];
    document.getElementById('pePREM_9').innerText=put_prem_values[8];
    document.getElementById('pePREM_10').innerText=put_prem_values[9];
    document.getElementById('pePREM_11').innerText=put_prem_values[10];
    document.getElementById('pePREM_12').innerText=put_prem_values[11];
    document.getElementById('pePREM_13').innerText=put_prem_values[12];
    document.getElementById('pePREM_14').innerText=put_prem_values[13];
    document.getElementById('pePREM_15').innerText=put_prem_values[14];
    document.getElementById('pePREM_16').innerText=put_prem_values[15];
    document.getElementById('pePREM_17').innerText=put_prem_values[16];
    document.getElementById('pePREM_18').innerText=put_prem_values[17];
    document.getElementById('pePREM_19').innerText=put_prem_values[18];
    document.getElementById('pePREM_20').innerText=put_prem_values[19];    
}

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
    populate_ChgOI_TimelyData_chart_TOTAL(labels,callChgOI,putChgOI,canvasID,msgStsID)
}

function populate_ChgOI_TimelyData_chart_TOTAL(labels, callChgOI, putChgOI, canvasID, msgStsID) {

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

async function getChgOI_timely_Data_FULL(apiPATH,canvasID,msgStsID)
{
    let n_time = new Date()
    console.log("Full ChgOI Fetching: " + n_time);
    document.getElementById(msgStsID).innerText = "Loading...";
    const obj = await fetch(apiPATH);
    const optionChainData = await obj.json();
    console.log(optionChainData);
    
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
            },
            {
                label: 'CALL ChgOI_PREV-01',
                data: ce_chgoi_prev01,
                borderColor: 'rgb(207, 115, 87)',
                backgroundColor: 'rgb(207, 115, 87)',
                tension: 0.3,
                fill: false,
                pointRadius: 1
            },
            {
                label: 'PUT ChgOI_PREV-01',
                data: pe_chgoi_prev01,
                borderColor: 'rgb(176, 204, 112)',
                backgroundColor: 'rgb(176, 204, 112)',
                tension: 0.3,
                fill: false,
                pointRadius: 1
            },
            {
                label: 'CALL ChgOI_NEXT-01',
                data: ce_chgoi_next01,
                borderColor: 'rgb(207, 115, 87)',
                backgroundColor: 'rgb(207, 115, 87)',
                tension: 0.3,
                fill: false,
                pointRadius: 1
            },
            {
                label: 'PUT ChgOI_NEXT-01',
                data: pe_chgoi_next01,
                borderColor: 'rgb(176, 204, 112)',
                backgroundColor: 'rgb(176, 204, 112)',
                tension: 0.3,
                fill: false,
                pointRadius: 1
            },

            {
                label: 'CALL ChgOI_PREV-02',
                data: ce_chgoi_prev02,
                borderColor: 'rgb(207, 115, 87)',
                backgroundColor: 'rgb(207, 115, 87)',
                tension: 0.3,
                fill: false,
                pointRadius: 1
            },
            {
                label: 'PUT ChgOI_PREV-02',
                data: pe_chgoi_prev02,
                borderColor: 'rgb(176, 204, 112)',
                backgroundColor: 'rgb(176, 204, 112)',
                tension: 0.3,
                fill: false,
                pointRadius: 1
            },
            {
                label: 'CALL ChgOI_NEXT-02',
                data: ce_chgoi_next02,
                borderColor: 'rgb(207, 115, 87)',
                backgroundColor: 'rgb(207, 115, 87)',
                tension: 0.3,
                fill: false,
                pointRadius: 1
            },
            {
                label: 'PUT ChgOI_NEXT-02',
                data: pe_chgoi_next02,
                borderColor: 'rgb(176, 204, 112)',
                backgroundColor: 'rgb(176, 204, 112)',
                tension: 0.3,
                fill: false,
                pointRadius: 1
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

function chgOI_timely_fetch_TOTAL() {

    // Prevent multiple intervals
    if (chgOIInterval_TOTAL !== null) return;

    chgOIInterval_TOTAL = setInterval(function () {
        getChgOI_timely_Data_TOTAL(
            'getChgOITimeSeriesData_TOTAL',
            'chgOI_timelydata_TOTAL',
            'msg-sts_09'
        );
    }, 120000);
}

function chgOI_timely_fetch_FULL() {

    // Prevent multiple intervals
    if (chgOIInterval_FULL !== null) return;

    chgOIInterval_FULL = setInterval(function () {
        getChgOI_timely_Data_FULL(
            'getChgOITimeSeriesData_FULL',
            'chgOI_timelydata_FULL',
            'msg-sts_06'
        );
    }, 120000);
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