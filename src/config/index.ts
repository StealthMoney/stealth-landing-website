import { config } from "dotenv";
config();

export const twak_property_id = process.env.TWAK_PROPERTY_ID;
export const twak_WIDGET_id = process.env.TWAK_WIDGET_ID;

if (!twak_property_id || !twak_WIDGET_id) {
  throw new Error("TWAK_PROPERTY_ID or TWAK_WIDGET_ID is not set");
}
