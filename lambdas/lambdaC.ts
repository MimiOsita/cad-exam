/* eslint-disable import/extensions, import/no-absolute-path */
import { SQSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { Order } from "../shared/types";
import { timeStamp } from "console";
import { createDDbDocClient } from "/opt/db";
import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";

const ddbDocClient = createDDbDocClient();
const snsClient = new SNSClient({ region: process.env.REGION });

export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  for (const record of event.Records) {
    const order: Order = JSON.parse(record.body);

    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: {
          ...order,
          timeStamp: new Date().toString(),
        },
      })
    );

    await snsClient.send(
      new PublishCommand({
        TopicArn: process.env.TOPIC_ARN,
        Message: JSON.stringify({
          eventId: order.detail.eventId,
          quantity: order.detail.quantity,
        }),
      })
    );
  }

};
