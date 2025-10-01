const soap = require('soap');

const url = 'http://localhost:8000/ws?wsdl';
const args = { directoryPath: 'D:\\SISTER\\SOAP API' };//diganti dulu sesuai path di komputermu
soap.createClient(url, function(err, client) {
  if (err) {
    console.error("Gagal membuat client:", err);
    return;
  }
  client.listFiles(args, function(err, result) {
    if (err) {
      console.error("Error saat memanggil API:", err);
      return;
    }
    console.log("Berhasil! Server merespons dengan:");
    console.log(result.result.item);
  });
});