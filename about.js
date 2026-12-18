window.onload = async function () {
  const lots = await getParkingLots();
  const body = document.getElementById("lots-table-body");
  body.innerHTML = "";

  for (let i = 0; i < lots.length; i++) {
    const row = document.createElement("tr");
    row.innerHTML =
      "<td>" + lots[i].name + "</td>" +
      "<td>" + lots[i].total_spots + "</td>" +
      "<td>" + lots[i].access_label + "</td>";
    body.appendChild(row);
  }
};