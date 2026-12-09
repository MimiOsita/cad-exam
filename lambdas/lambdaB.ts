import { SQSHandler } from "aws-lambda";


export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  for (const record of event.Records) {
    const failure = JSON.parse(record.body);
    const snsMessage = failure.requestPayload.Records[0].Sns;
    console.log("Failed event ", snsMessage.Message);
    console.log("Attributes ", JSON.stringify(snsMessage.MessageAttributes));
    console.log("Error ", failure.responePayload.errorMessage);
  }

};
