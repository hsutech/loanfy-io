const domain = "cumberlandfinance.com";
const enabled = process.env.APPLICATION_DOMAIN === domain ||
  (process.env.CF_PAGES === "1" && process.env.CF_PAGES_BRANCH === "sites/cumberlandfinance-com" && process.env.CF_PAGES_URL?.endsWith(".cumberlandfinance-com.pages.dev"));
const campaign = process.env.ZERO_PARALLEL_CAMPAIGN || "B6BF579C21C142E280EEB573FA1D1CDD";
if (enabled && !/^[a-f0-9]{32}$/i.test(campaign)) throw Error("Invalid campaign");
export default {enabled, campaign:enabled ? campaign : ""};
