const cron = require("node-cron");
const axios = require("axios");
const logger = require("./logger");
const express = require("express");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = express();
const port = process.env.PORT;

process.env.TZ = "Asia/Calcutta";
console.log(new Date().toString());

app.use((req, res, next) => {
  next();
});

app.get("/", function (req, res) {
  res.send("Welcome to Cron Service");
});

app.use("/infoLog", express.static(path.join(__dirname, "./info.log")));
app.use("/errorLog", express.static(path.join(__dirname, "./error.log")));

//UPDATE SLA FOR THE CASES THAT ARE IN OPEN AND INPROGRESS STATUS
cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}case/updateSla`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

//REMOVE TEMPORARY CASE FORM DETAILS FROM TABLE
cron.schedule("0 5 * * *", async () => {
  // cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}case/remove/tempCaseFormDetail`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

//POLICY INTERESTED CUSTOMER REPORT
cron.schedule("0 6 * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}case/sendPolicyInterestedCustomerReport`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

//REMINDER PROCESS
cron.schedule("*/1 * * * *", async () => {
  try {
    // console.log("Reminders Triggered", new Date());
    await axios.get(`${process.env.API_GATEWAY_URL}case/triggerReminder`);
  } catch (error) {
    console.log("Error while triggering reminder", error);
  }
});

// EVERY DAY AT 12 AM
cron.schedule("0 0 * * *", () => {
  // cron.schedule("*/5 * * * *", () => {
  cleanupLogFiles();
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}user/attendance/autoEndShift`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}user/attendance/autoStartShift`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}user/attendance/shiftEndReminder`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

// CRM SLA process Cron
cron.schedule("*/1 * * * *", async () => {
  try {
    await axios.post(`${process.env.API_GATEWAY_URL}/case/crmSla`);
  } catch (error) {
    logger.error("Error while processing CRM cases for SLA", error);
  }
});

//COCO ASSET ACTIVATE REMINDER
cron.schedule("0 6 * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}case/manager/cocoAssetActiveReminder`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

// EVERY DAY AT 1 AM
cron.schedule("0 1 * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}master/deleteDistanceMatrixApiDetail`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    await axios.get(`${process.env.API_GATEWAY_URL}/case/laterServiceProcess`);
  } catch (error) {
    logger.error("Error while processing later services", error);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    await axios.get(`${process.env.API_GATEWAY_URL}/case/agentFollowUp`);
  } catch (error) {
    logger.error("Error while agent follow up", error);
  }
});

// Run every day at 00:10 AM
cron.schedule("10 0 * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}case/removeOldLogs`,
      {
        logType: "audit",
      }
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

// Run every day at 00:10 AM
cron.schedule("10 0 * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}case/removeOldLogs`,
      {
        logType: "error",
      }
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/mobileAppUsageReport/sync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

// Run every day at 00:30 AM
cron.schedule("30 0 * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/removeOldReports`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}case/clearStaleCaseProcessingLocks`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/aspRejectionReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/autoAllocatedAspReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/loginLogoutReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/aspPortalSyncCallsReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/interactionReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/attendanceReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/reminderReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/mechanicStatusReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/aspActivityReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/customerFeedbackReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/agentProductivityReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

//UPDATE AGENT PRODUCTIVITY FOR ALL AGENTS (EVERY MINUTE)
cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}case/updateAllAgentsProductivity`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

//AUTO-END BREAKS/MEAL BREAKS EXCEEDING LIMITS (EVERY MINUTE)
cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}user/autoEndBreaksExceedingLimits`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

//UPDATE PREVIOUS DAY AGENT PRODUCTIVITY STATUS (EVERY DAY AT 5:00 AM)
cron.schedule("0 5 * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}case/updatePreviousDayAgentProductivityStatus`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

// AUTO REMINDER FOR ACTIVITIES
cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}case/reminder/autoReminderForActivities`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/clientReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/clientReportWithMobileNumberSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/caseReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/exceptionReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/financialReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

cron.schedule("*/1 * * * *", async () => {
  try {
    const result = await axios.post(
      `${process.env.API_GATEWAY_URL}report/activityReportSync`,
      {}
    );
    logger.info(result.data);
  } catch (err) {
    logger.error(err);
  }
});

function cleanupLogFiles() {
  try {
    fs.writeFileSync("error.log", ""); // Truncate error.log
    fs.writeFileSync("info.log", ""); // Truncate combined.log
    logger.info("Log files truncated successfully.");
  } catch (err) {
    logger.error("Error removing log files:", err);
  }
}

app.listen(port, () => {
  console.log(`Cron server is running on port ${port}`);
});

module.exports = app;
