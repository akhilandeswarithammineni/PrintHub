const fileInput = document.getElementById("fileInput");
const fileName = document.getElementById("fileName");
const copies = document.getElementById("copies");
const type = document.getElementById("type");
const price = document.getElementById("price");

fileInput.addEventListener("change", function () {
    if (this.files.length > 0) {
        fileName.innerText = this.files[0].name;
    }
});

function calculate() {
    let rate = type.value === "color" ? 10 : 2;
    price.innerText = rate * copies.value;
}

copies.addEventListener("input", calculate);
type.addEventListener("change", calculate);

document.getElementById("uploadForm").addEventListener("submit", async function(e){

    e.preventDefault();

    const formData = new FormData(this);

    const response = await fetch("/upload",{
        method:"POST",
        body:formData
    });

    const result = await response.text();

    alert(result);

});

function order(){

alert("Payment page will be added in the next step.");

}