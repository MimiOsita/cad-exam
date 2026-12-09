/* eslint-disable import/extensions, import/no-absolute-path */
import { Handler } from "aws-lambda";
import { UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { unmarshall } from "@aws-sdk/util-dynamodb";
import { Order } from "../shared/types";
import { createDDbDocClient } from "/opt/db";

const ddbDocClient = createDDbDocClient();

export const handler: Handler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  for (const record of event.Records) {
    const { eventId, quantity } = JSON.parse(record.body);

    await ddbDocClient.send(
      new UpdateCommand({
        TableName: process.env.TABLE_NAME,
        Key: { id: eventId },
        UpdateExpression: "SET ticketsSold = if_not_exists(ticketsSold, :zero) + :quantity",
        ExpressionAttributeValues: {
          ":zero": 0,
          ":quantity": quantity,
        },
      })
    );
  }

};
