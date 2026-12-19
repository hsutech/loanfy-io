const enabled = process.env.APPLICATION_DOMAIN === "monroecarloans.com";
const campaign = process.env.ZERO_PARALLEL_CAMPAIGN || "";
if(enabled && !/^[a-f0-9]{32}$/i.test(campaign)) throw Error("Set a valid campaign for this domain");
export default {enabled,campaign:enabled ? campaign : ""};
