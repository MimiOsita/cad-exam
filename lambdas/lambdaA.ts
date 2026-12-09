/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event, VenueType  } from "../shared/types";
import { createDDbDocClient } from "../shared/db";
import { EventType } from "@aws-sdk/client-ses";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  for(const record of event.Records) {
    const message: Event = JSON.parse(record.Sns.Message);
    const attributes = record.Sns.MessageAttributes;

    const eventItem: DBEventItem = {
      ...message,
      venueType: attributes.venue_type.Value as VenueType,
      eventType: attributes.event_type.Value as EventType,
    };

    if (eventItem.eventType === "Sport" && eventItem.venueType === "Theatre") {
      throw new Error(`Invalid event ${eventItem.id}: a Sport event cannot be held in a Theatre`);
    }

    console.log("Event item ", JSON.stringify(eventItem));

    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: eventItem,
      })
    );
  }

};
