const adminPanel =
document.getElementById("adminPanel");

const board = document.getElementById("board");
const positionSelect = document.getElementById("positionSelect");
const entryTable = document.querySelector("#entryTable tbody");
const addRowBtn = document.getElementById("addRowBtn");
const saveAllBtn = document.getElementById("saveAllBtn");
const pdfBtn = document.getElementById("pdfBtn");
let isAdmin = false;

const adminLoginBtn =
document.getElementById("adminLoginBtn");

const loginPanel =
document.getElementById("loginPanel");

const loginSubmit =
document.getElementById("loginSubmit");

const adminUser =
document.getElementById("adminUser");

const adminPass =
document.getElementById("adminPass");

const layout = [

{
line:"LINE 8",
boxes:[
{title:"ADI SIDE",position:"LINE 8 ADI"},
{title:"KLL SIDE",position:"LINE 8 KLL"}
]
},

{
line:"LINE 7",
boxes:[
{title:"ADI SIDE",position:"LINE 7 ADI"},
{title:"KLL SIDE",position:"LINE 7 KLL"}
]
},

{
line:"LINE 6",
boxes:[
{title:"NEW WASH HOUSE 2",position:"NEW WASH HOUSE 2"},
{title:"ADI SIDE",position:"LINE 6 ADI"},
{title:"KLL SIDE",position:"LINE 6 KLL"}
]
},

{
line:"LINE 5",
boxes:[
{title:"NEW WASH HOUSE 1",position:"NEW WASH HOUSE 1"},
{title:"ADI SIDE",position:"LINE 5 ADI"},
{title:"KLL SIDE",position:"LINE 5 KLL"}
]
},

{
line:"LINE 4",
boxes:[
{title:"ADI SIDE",position:"LINE 4 ADI"},
{title:"KLL SIDE",position:"LINE 4 KLL"}
]
},

{
line:"LINE 3",
boxes:[
{title:"OLD WASH HOUSE 2",position:"OLD WASH HOUSE 2"},
{title:"ADI SIDE",position:"LINE 3 ADI"},
{title:"KLL SIDE",position:"LINE 3 KLL"}
]
},

{
line:"LINE 2",
boxes:[
{title:"OLD WASH HOUSE 1",position:"OLD WASH HOUSE 1"},
{title:"ADI SIDE",position:"LINE 2 ADI"},
{title:"KLL SIDE",position:"LINE 2 KLL"}
]
},

{
line:"LINE 1",
boxes:[
{title:"ADI SIDE",position:"LINE 1 ADI"},
{title:"KLL SIDE",position:"LINE 1 KLL"}
]
},

{
line:"LINE 0",
boxes:[
{title:"ADI SIDE",position:"LINE 0 ADI"},
{title:"KLL SIDE",position:"LINE 0 KLL"}
]
},

{
line:"E1",
boxes:[
{title:"ADI SIDE",position:"E1 ADI"},
{title:"KLL SIDE",position:"E1 KLL"}
]
},

{
line:"E2",
boxes:[
{title:"ADI SIDE",position:"E2 ADI"},
{title:"KLL SIDE",position:"E2 KLL"}
]
}

];
// Position Dropdown Fill

function loadPositions() {

    positionSelect.innerHTML = "";

    layout.forEach(line => {

        line.boxes.forEach(box => {

            const option = document.createElement("option");

            option.value = box.position;
option.textContent = box.position;

            positionSelect.appendChild(option);

        });

    });

}
// One Entry Row

function addRow(
    locoNo = "",
    locoType = "",
    status = "Stable"
){

    const row = document.createElement("tr");

    row.innerHTML = `

    <td>

        <input
        type="text"
        class="locoNo"
        value="${locoNo}">

    </td>

    <td>

        <input
        type="text"
        class="locoType"
        value="${locoType}">

    </td>

    <td>

        <select class="status">

            <option ${status=="Stable"?"selected":""}>Stable</option>

            <option ${status=="Maintenance"?"selected":""}>Maintenance</option>

            <option ${status=="Painting"?"selected":""}>Painting</option>

            <option ${status=="Ineffective"?"selected":""}>Ineffective</option>

            <option ${status=="Condemnation"?"selected":""}>Condemnation</option>

            <option ${status=="Washing"?"selected":""}>Washing</option>

        </select>

    </td>

    <td>

        <button
        class="removeRow">

        ❌

        </button>

    </td>

    `;

    row.querySelector(".removeRow")
    .onclick=()=>row.remove();

    entryTable.appendChild(row);

}
addRowBtn.addEventListener("click", () => addRow());
saveAllBtn.addEventListener("click", saveAll);
pdfBtn.addEventListener("click", exportPDF);
function createBox(box){

return `
<div class="position-box">

<div class="box-header">
<span class="position-name">${box.title}</span>
<span class="loco-count">(0 Locos)</span>
</div>

<table
class="position-table"
id="${box.position.replace(/\s/g,'_')}">

<thead>

<tr>
<th>Loco No</th>
<th>Type</th>
<th>Status</th>
</tr>

</thead>

<tbody>

</tbody>

</table>

</div>
`;
}

async function saveAll() {

    const position = positionSelect.value;

    const rows = entryTable.querySelectorAll("tr");

    if (rows.length === 0) {

        alert("No entries to save.");
        return;

    }

    // Purani entries delete
    const { error: deleteError } = await supabaseClient
        .from("loco_positions")
        .delete()
        .eq("position", position);

    if (deleteError) {

        console.log(deleteError);
        alert("Delete Error");
        return;

    }

    // Nayi entries save
    const records = [];

    rows.forEach(row => {

        const locoNo = row.querySelector(".locoNo").value.trim();
        const locoType = row.querySelector(".locoType").value.trim();
        const status = row.querySelector(".status").value;

        if (locoNo === "") return;

        records.push({

            loco_no: locoNo,
            loco_type: locoType,
            position: position,
            status: status,
            updated_by: "ADMIN ML"

        });

    });
   

    if (records.length > 0) {
         await supabaseClient
.from("loco_positions")
.delete()
.in(
    "loco_no",
    records.map(r => r.loco_no)
);

        const { error: insertError } = await supabaseClient
            .from("loco_positions")
            .insert(records);

        if (insertError) {

            console.log(insertError);
            alert("Save Failed");
            return;

        }

    }

    document.getElementById("lastUpdated").innerText =
new Date().toLocaleString();

document.getElementById("updatedBy").innerText =
"ADMIN ML";

alert("Saved Successfully");

loadData();

}
async function exportPDF() {

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    const { data, error } = await supabaseClient
        .from("loco_positions")
        .select("position,loco_no")
        .order("position");

    if (error) {

        alert("Export Failed");
        console.log(error);
        return;

    }

    const rows = [];

    data.forEach(item => {

        rows.push([
            item.position,
            item.loco_no
        ]);

    });

    doc.autoTable({

        head: [["Position", "Loco No"]],
        body: rows,
        theme: "grid",

        styles: {

            fontSize: 10

        }

    });

    doc.save("Loco_Position_Board.pdf");

}
async function loadPositionData() {

    const position = positionSelect.value;

    // Table empty
    entryTable.innerHTML = "";

    const { data, error } = await supabaseClient
        .from("loco_positions")
        .select("*")
        .eq("position", position);

    if (error) {
        console.log(error);
        return;
    }

    // Agar koi loco nahi hai to ek blank row
    if (data.length === 0) {
        addRow();
        return;
    }

    // Existing locos load karo
    data.forEach(loco => {

        addRow(
            loco.loco_no,
            loco.loco_type,
            loco.status
        );

    });

}
async function loadData() {

    const { data, error } = await supabaseClient
        .from("loco_positions")
        .select("*")
        .order("updated_at", { ascending: false });

    if (error) {
        console.error(error);
        return;
    }

    console.log(data);
    //console.log(data[0]);

document.getElementById("totalLocos").innerText =
data.length;
if (data.length > 0) {

    document.getElementById("lastUpdated").innerText =
        new Date(data[0].updated_at).toLocaleString();

    document.getElementById("updatedBy").innerText =
        data[0].updated_by;

}

// Sab tables pehle empty karo
document.querySelectorAll(".position-table tbody")
.forEach(tbody=>tbody.innerHTML="");

    // Har record ko uske position me dikhana
    data.forEach(loco => {

        const table = document.querySelector(
            "#" + loco.position.replace(/\s/g, "_") + " tbody"
        );

        if (!table) return;

        table.innerHTML += `
        
        <tr>
            <td>${loco.loco_no}</td>
            <td>${loco.loco_type}</td>
            <td>${loco.status}</td>
        </tr>
        `;
        const box =
table.closest(".position-box");

const count =
table.querySelectorAll("tr").length;

box.querySelector(".loco-count").innerText =
`(${count} Locos)`;

    });

}
layout.forEach(section=>{

const lineSection =
document.createElement("div");

lineSection.className =
"line-section";

lineSection.innerHTML = `
<div class="line-title">
${section.line}
</div>
`;

const rowDiv =
document.createElement("div");

rowDiv.className =
section.boxes.length===3
? "board-row three-box"
: "board-row two-box";

section.boxes.forEach(box=>{
rowDiv.innerHTML += createBox(box);
});

lineSection.appendChild(rowDiv);

board.appendChild(lineSection);

});
loadData();
adminLoginBtn.addEventListener("click", () => {

    if (!isAdmin) {

        loginPanel.style.display = "flex";

    } else {

        isAdmin = false;
        localStorage.removeItem("isAdmin");


loginPanel.style.display = "none";

adminPanel.style.display = "none";

adminLoginBtn.innerText = "Admin Login";

    }

});

loginSubmit.addEventListener("click", () => {

    if (
        adminUser.value === "ADMIN ML" &&
        adminPass.value === "1234"
    ) {

        isAdmin = true;
        localStorage.setItem("isAdmin", "true");

        loginPanel.style.display = "none";

        adminLoginBtn.innerText = "User View";
        adminPanel.style.display="block";
        //adminPanel.style.display="none";

        adminUser.value = "";

        adminPass.value = "";

        alert("Welcome ADMIN ML");

    } else {

        alert("Invalid Username or Password");

    }

});
loadPositions();

positionSelect.addEventListener(
    "change",
    loadPositionData
);

loadPositionData();
// Restore Admin Session

if (localStorage.getItem("isAdmin") === "true") {

    isAdmin = true;

    adminPanel.style.display = "block";

    adminLoginBtn.innerText = "User View";

}