const soap = require('soap');
const express = require('express');
const fs = require('fs');
const fileServiceLogic = {
  FileService: {
    FileServiceSoapPort: {
      listFiles: function(args, callback) {
        console.log(`Menerima permintaan untuk direktori: ${args.directoryPath}`);
        const directoryPath = args.directoryPath;
        let response = { result: { item: [] } };

        try {
          if (fs.existsSync(directoryPath) && fs.lstatSync(directoryPath).isDirectory()) {
            const files = fs.readdirSync(directoryPath);
            response.result.item = files;
          } else {
            response.result.item.push("Error: Directory not found or is not a directory.");
          }
        } catch (err) {
          response.result.item.push(`Error: ${err.message}`);
        }
        callback(response);
      }
    }
  }
};
const wsdl_xml = `
<definitions name="FileService"
    targetNamespace="http://www.example.com/fileService"
    xmlns="http://schemas.xmlsoap.org/wsdl/"
    xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/"
    xmlns:tns="http://www.example.com/fileService"
    xmlns:xsd="http://www.w3.org/2001/XMLSchema">

    <message name="listFilesRequest">
        <part name="directoryPath" type="xsd:string"/>
    </message>
    <message name="listFilesResponse">
        <part name="result" type="tns:ArrayOfString"/>
    </message>

    <portType name="FileServicePortType">
        <operation name="listFiles">
            <input message="tns:listFilesRequest"/>
            <output message="tns:listFilesResponse"/>
        </operation>
    </portType>

    <binding name="FileServiceSoapBinding" type="tns:FileServicePortType">
        <soap:binding style="rpc" transport="http://schemas.xmlsoap.org/soap/http"/>
        <operation name="listFiles">
            <soap:operation soapAction="listFiles"/>
            <input>
                <soap:body use="literal" namespace="http://www.example.com/fileService"/>
            </input>
            <output>
                <soap:body use="literal" namespace="http://www.example.com/fileService"/>
            </output>
        </operation>
    </binding>

    <service name="FileService">
        <port name="FileServiceSoapPort" binding="tns:FileServiceSoapBinding">
            <soap:address location="http://localhost:8000/ws"/>
        </port>
    </service>

    <types>
      <xsd:schema targetNamespace="http://www.example.com/fileService">
        <xsd:complexType name="ArrayOfString">
          <xsd:sequence>
            <xsd:element name="item" type="xsd:string" minOccurs="0" maxOccurs="unbounded"/>
          </xsd:sequence>
        </xsd:complexType>
      </xsd:schema>
    </types>
</definitions>
`;

const app = express();
const port = 8000;

app.listen(port, function() {
  console.log(`Server Node.js berjalan di http://localhost:${port}`);
  soap.listen(app, '/ws', fileServiceLogic, wsdl_xml, () => {
      console.log('SOAP service aktif di endpoint: /ws');
      console.log(`WSDL tersedia di: http://localhost:8000/ws?wsdl`);
  });
});