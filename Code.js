/**
 * DEALER COLLECTION & PROJECTION TRACKING APP
 * Backend Logic
 */

const SHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();
const TIMEZONE = "Asia/Dhaka";

const SHEET_SCHEMAS = {
  Auth: {
    requiredKeys: ["userId", "password", "role", "name"],
    optionalKeys: ["phone", "email", "photo"],
    aliases: {
      userId: ["User_ID", "UserId", "User ID", "ID", "Login_ID"],
      role: ["Role", "User_Role"],
      password: ["Password", "Pass", "PIN"],
      name: ["Name", "User_Name", "Full_Name", "Display_Name"],
      phone: ["Phone", "Phone_Number", "Mobile", "Contact_Number"],
      email: ["Email", "Email_Address"],
      photo: ["Photo", "Image", "Avatar"]
    }
  },
  Hierarchy: {
    requiredKeys: ["dealerName", "tsmId", "asmId", "rsmId"],
    optionalKeys: ["secondarySales", "srName", "dealerCode", "bankName", "rsmName", "activeFlag", "area", "route"],
    aliases: {
      asmId: ["ASM_ID", "ASM ID", "ASM"],
      rsmId: ["RSM_ID", "RSM ID", "RSM"],
      rsmName: ["RSM", "RSM_Name", "RSM Name", "Regional_Manager_Name", "Regional Manager Name", "Manager_Name", "Manager Name"],
      activeFlag: ["Status", "Active", "Is_Active", "Is Active", "TSO_Status", "Employee_Status"],
      tsmId: ["TSM_ID", "TSM ID", "TSM", "SR_ID", "SR ID"],
      dealerName: ["Dealer_Name", "Dealer Name", "Dealer", "Dealer_Name "],
      secondarySales: ["Secondary_Sales", "Secondary Sales", "Monthly_Sales", "Monthly Sales"],
      srName: ["TSM", "TSO_Name", "TSO Name", "SR_Name", "SR Name", "TSM_Name", "TSM Name", "Employee_Name", "Employee Name", "Name", "Sales_Rep_Name", "Sales Rep Name"],
      dealerCode: ["Dealer_Code", "Dealer Code", "Code", "Dealer_ID", "Dealer ID"],
      bankName: ["Bank Name", "Bank_Name", "Bank"],
      area: ["Area", "Dealer_Area"],
      route: ["Route", "Route_Name"]
    }
  },
  Data: {
    requiredKeys: ["businessDate", "type", "tsmId", "dealerName", "amount"],
    optionalKeys: ["txId", "createdAt", "rsmId", "asmId", "bank", "status", "submittedBy", "submittedAt", "remarks", "srName", "latitude", "longitude", "photo"],
    aliases: {
      txId: ["TX_ID", "Tx_ID", "Transaction_ID", "Transaction ID", "ID"],
      businessDate: ["Date", "Business_Date", "Business Date", "Entry_Date", "Transaction_Date"],
      type: ["Type", "Entry_Type", "Transaction_Type"],
      tsmId: ["TSM_ID", "TSM ID", "TSM", "SR_ID", "SR ID"],
      rsmId: ["RSM_ID", "RSM ID", "RSM"],
      asmId: ["ASM_ID", "ASM ID", "ASM"],
      dealerName: ["Dealer_Name", "Dealer Name", "Dealer"],
      amount: ["Amount", "Total_Amount", "Value"],
      createdAt: ["Created_At", "Created At", "Timestamp", "CreatedAt"],
      bank: ["Bank", "Bank_Name", "Bank Name"],
      status: ["Status", "Entry_Status", "Submission_Status"],
      submittedBy: ["Submitted_By", "Submitted By", "SubmittedBy"],
      submittedAt: ["Submitted_At", "Submitted At", "SubmittedAt"],
      remarks: ["Remarks", "Comment", "Notes"],
      srName: ["SR_Name", "SR Name", "Sales_Rep_Name", "Sales Rep Name"],
      latitude: ["Latitude", "Lat"],
      longitude: ["Longitude", "Lng", "Long"],
      photo: ["Photo", "Image", "Attachment"]
    }
  }
};

function doGet(e) {
  if (e && e.parameter && e.parameter.asset === "service-worker.js") {
    return ContentService
      .createTextOutput(HtmlService.createHtmlOutputFromFile("ServiceWorker").getContent())
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return HtmlService.createTemplateFromFile("Index")
    .evaluate()
    .setTitle("Dealer Tracker")
    .addMetaTag("viewport", "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function loginUser(userId, password) {
  try {
    const authContext = getSheetContext("Auth", null, {
      moduleName: "Authentication"
    });

    const normalizedUserId = normalizeComparableValue(userId);
    const normalizedPassword = normalizeComparableValue(password);

    for (let i = 0; i < authContext.rows.length; i++) {
      const row = authContext.rows[i];
      if (
        normalizeComparableValue(getRowValue(row, "userId")) === normalizedUserId &&
        normalizeComparableValue(getRowValue(row, "password")) === normalizedPassword
      ) {
        return {
          status: "success",
          user: {
            id: getRowValue(row, "userId"),
            role: getRowValue(row, "role"),
            name: getRowValue(row, "name")
          }
        };
      }
    }

    return { status: "error", message: "Invalid UserID or Password" };
  } catch (error) {
    return { status: "error", message: "Login error: " + error.message };
  }
}

function getFilteredReportData(user, selectedDate, selectedDealer) {
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const dataContext = getSheetContext("Data", ss, {
      moduleName: "Filtered Report",
      requiredKeys: ["createdAt"]
    });
    const hierarchyScope = getHierarchyScope(user, ss);
    const allowedTSMs = hierarchyScope.allowedTSMs;
    const isTSM = user.role === "TSM";

    let filteredData = [];

    for (let i = 0; i < dataContext.rows.length; i++) {
      const row = dataContext.rows[i];
      const rowDate = formatSheetDate(getRowValue(row, "businessDate"));
      if (!rowDate || rowDate !== selectedDate) {
        continue;
      }

      const tsmId = String(getRowValue(row, "tsmId"));
      const dealerName = getRowValue(row, "dealerName");

      if (!allowedTSMs.includes(tsmId)) {
        continue;
      }

      if (selectedDealer !== "all" && dealerName !== selectedDealer) {
        continue;
      }

      if (isTSM && tsmId !== String(user.id)) {
        continue;
      }

      filteredData.push({
        type: getRowValue(row, "type"),
        dealer: dealerName,
        amount: toNumber(getRowValue(row, "amount")),
        tsm: tsmId,
        timestamp: toTimestamp(getRowValue(row, "createdAt")),
        bank: getRowValue(row, "bank")
      });
    }

    filteredData.sort(function(a, b) {
      return b.timestamp - a.timestamp;
    });

    return filteredData;
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    console.error("Error in getFilteredReportData:", error);
    return [];
  }
}

function getSecondaryData(user, ss) {
  try {
    const hierarchyContext = getSheetContext("Hierarchy", ss, {
      moduleName: "Secondary Data",
      requiredKeys: ["secondarySales"]
    });
    let totalSecondaryThisMonth = 0;
    let dealerSecondary = {};
    let dealerNames = [];

    for (let i = 0; i < hierarchyContext.rows.length; i++) {
      const row = hierarchyContext.rows[i];
      if (String(getRowValue(row, "tsmId")) !== String(user.id)) {
        continue;
      }

      const dealerName = getRowValue(row, "dealerName");
      const secondary = toNumber(getRowValue(row, "secondarySales"));

      dealerNames.push(dealerName);
      dealerSecondary[dealerName] = secondary;
      totalSecondaryThisMonth += secondary;
    }

    return {
      totalSecondaryThisMonth: totalSecondaryThisMonth,
      dealerSecondary: dealerSecondary,
      dealerNames: dealerNames
    };
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    return {
      totalSecondaryThisMonth: 0,
      dealerSecondary: {},
      dealerNames: []
    };
  }
}

function getDealerCollectionThisMonth(user, ss) {
  try {
    const dataContext = getSheetContext("Data", ss, {
      moduleName: "Dealer Collection This Month",
      requiredKeys: []
    });
    const todayStr = formatSheetDate(new Date());
    const thisMonth = todayStr.substring(0, 7);
    let dealerCollection = {};

    for (let i = 0; i < dataContext.rows.length; i++) {
      const row = dataContext.rows[i];
      const rowDate = formatSheetDate(getRowValue(row, "businessDate"));
      if (!rowDate) {
        continue;
      }

      const rowMonth = rowDate.substring(0, 7);
      const tsmId = String(getRowValue(row, "tsmId"));
      const dealerName = getRowValue(row, "dealerName");
      const type = getRowValue(row, "type");
      const amount = toNumber(getRowValue(row, "amount"));

      if (tsmId === String(user.id) && rowMonth === thisMonth && type === "Collection") {
        if (!dealerCollection[dealerName]) {
          dealerCollection[dealerName] = 0;
        }
        dealerCollection[dealerName] += amount;
      }
    }

    return dealerCollection;
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    return {};
  }
}

function getDashboardData(user) {
  try {
    const todayStr = formatSheetDate(new Date());
    const tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrowStr = formatSheetDate(tomorrowDate);

    const ss = SpreadsheetApp.openById(SHEET_ID);
    const dataContext = getSheetContext("Data", ss, {
      moduleName: "Dashboard"
    });
    const hierarchy = getHierarchyScope(user, ss);
    const allowedTSMs = hierarchy.allowedTSMs;

    let metrics = {
      todayCollection: 0,
      tomorrowProjection: 0,
      todayProjectionRef: 0,
      monthCollection: 0,
      monthProjection: 0,
      monthFail: 0,
      last30SuccessCount: 0,
      last30SuccessAmt: 0,
      last30FailCount: 0,
      last30FailAmt: 0,
      monthSecondary: 0,
      todayRemaining: 0
    };

    if (user.role === "TSM") {
      const secondaryData = getSecondaryData(user, ss);
      metrics.monthSecondary = secondaryData.totalSecondaryThisMonth;
    }

    let dailyMap = {};

    for (let i = 0; i < dataContext.rows.length; i++) {
      const row = dataContext.rows[i];
      const rowDate = formatSheetDate(getRowValue(row, "businessDate"));
      if (!rowDate) {
        continue;
      }

      const type = getRowValue(row, "type");
      const tsmId = String(getRowValue(row, "tsmId"));
      const dealerName = getRowValue(row, "dealerName");
      const amount = toNumber(getRowValue(row, "amount"));

      if (!allowedTSMs.includes(tsmId)) {
        continue;
      }

      const isToday = rowDate === todayStr;
      const isTomorrow = rowDate === tomorrowStr;
      const isThisMonth = rowDate.substring(0, 7) === todayStr.substring(0, 7);

      if (isToday && type === "Collection") metrics.todayCollection += amount;
      if (isTomorrow && type === "Projection") metrics.tomorrowProjection += amount;
      if (isToday && type === "Projection") metrics.todayProjectionRef += amount;

      if (isThisMonth) {
        if (type === "Collection") metrics.monthCollection += amount;
        if (type === "Projection") metrics.monthProjection += amount;
      }

      const key = dealerName + "_" + tsmId + "_" + rowDate;
      if (!dailyMap[key]) {
        dailyMap[key] = { proj: 0, coll: 0, date: rowDate };
      }

      if (type === "Projection") dailyMap[key].proj += amount;
      if (type === "Collection") dailyMap[key].coll += amount;
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    Object.keys(dailyMap).forEach(function(key) {
      const entry = dailyMap[key];
      const entryDateObj = new Date(entry.date);
      let fail = 0;

      if (entry.proj > entry.coll) {
        fail = entry.proj - entry.coll;
      }

      if (entry.date.substring(0, 7) === todayStr.substring(0, 7)) {
        metrics.monthFail += fail;
      }

      if (entryDateObj >= thirtyDaysAgo && entryDateObj <= new Date()) {
        if (fail > 0) {
          metrics.last30FailCount++;
          metrics.last30FailAmt += entry.coll;
        } else if (entry.coll > 0) {
          metrics.last30SuccessCount++;
          metrics.last30SuccessAmt += entry.coll;
        }
      }
    });

    let strictRemaining = 0;
    Object.keys(dailyMap).forEach(function(key) {
      if (dailyMap[key].date === todayStr) {
        const gap = dailyMap[key].proj - dailyMap[key].coll;
        if (gap > 0) {
          strictRemaining += gap;
        }
      }
    });
    metrics.todayRemaining = strictRemaining;

    return metrics;
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    return {
      todayCollection: 0,
      tomorrowProjection: 0,
      todayProjectionRef: 0,
      monthCollection: 0,
      monthProjection: 0,
      monthFail: 0,
      last30SuccessCount: 0,
      last30SuccessAmt: 0,
      last30FailCount: 0,
      last30FailAmt: 0,
      monthSecondary: 0,
      todayRemaining: 0
    };
  }
}

function getDailyCollectionComplianceMonitor(user, selectedDate) {
  if (user.role !== "Admin") {
    return { error: "Access denied" };
  }

  try {
    const todayStr = formatSheetDate(new Date());
    const normalizedDate = normalizeComparableValue(selectedDate);
    const targetDate = /^\d{4}-\d{2}-\d{2}$/.test(normalizedDate) ? normalizedDate : todayStr;

    const ss = SpreadsheetApp.openById(SHEET_ID);
    const hierarchyContext = getSheetContext("Hierarchy", ss, {
      moduleName: "Daily TSO Submission Monitor Hierarchy"
    });
    const dataContext = getSheetContext("Data", ss, {
      moduleName: "Daily Collection Compliance Monitor Data"
    });

    const tsoMap = {};
    for (let i = 0; i < hierarchyContext.rows.length; i++) {
      const row = hierarchyContext.rows[i];
      const tsoId = normalizeComparableValue(getRowValue(row, "tsmId"));
      if (!tsoId) {
        continue;
      }

      if (!isActiveHierarchyTSO(row, hierarchyContext)) {
        continue;
      }

      const tsoName = getHierarchyDisplayValue(hierarchyContext, i, [
        "TSM",
        "TSO_Name",
        "TSO Name",
        "SR_Name",
        "SR Name",
        "TSM_Name",
        "TSM Name",
        "Employee_Name",
        "Employee Name",
        "Name",
        "Sales_Rep_Name",
        "Sales Rep Name"
      ]) || getOptionalTrimmedValue(row, "srName") || tsoId;
      const rsmId = normalizeComparableValue(getRowValue(row, "rsmId"));
      const rsmName = getHierarchyDisplayValue(hierarchyContext, i, [
        "RSM",
        "RSM_Name",
        "RSM Name",
        "Regional_Manager_Name",
        "Regional Manager Name",
        "Manager_Name",
        "Manager Name"
      ]) || getOptionalTrimmedValue(row, "rsmName") || rsmId;
      if (!tsoMap[tsoId]) {
        tsoMap[tsoId] = {
          id: tsoId,
          name: tsoName,
          rsmId: rsmId,
          rsmName: rsmName,
          lastCollectionDate: "Never"
        };
      } else if (!tsoMap[tsoId].name && tsoName) {
        tsoMap[tsoId].name = tsoName;
      } else if (!tsoMap[tsoId].rsmId && rsmId) {
        tsoMap[tsoId].rsmId = rsmId;
      } else if (!tsoMap[tsoId].rsmName && rsmName) {
        tsoMap[tsoId].rsmName = rsmName;
      }
    }

    const submittedTSOIds = {};
    for (let i = 0; i < dataContext.rows.length; i++) {
      const row = dataContext.rows[i];
      const rowDate = formatSheetDate(getRowValue(row, "businessDate"));
      const type = getRowValue(row, "type");
      if (type !== "Collection") {
        continue;
      }

      const tsoId = normalizeComparableValue(getRowValue(row, "tsmId"));
      if (!tsoId || !tsoMap[tsoId]) {
        continue;
      }

      if (
        rowDate &&
        (
          tsoMap[tsoId].lastCollectionDate === "Never" ||
          rowDate > tsoMap[tsoId].lastCollectionDate
        )
      ) {
        tsoMap[tsoId].lastCollectionDate = rowDate;
      }

      if (rowDate === targetDate) {
        submittedTSOIds[tsoId] = true;
      }
    }

    const totalTSO = Object.keys(tsoMap).length;
    const submittedTSOList = Object.keys(submittedTSOIds);
    const submittedTSO = submittedTSOList.length;
    const pendingTSO = Math.max(0, totalTSO - submittedTSO);
    const compliance = totalTSO > 0 ? (submittedTSO / totalTSO) * 100 : 0;
    const rsmOptionMap = {};

    Object.keys(tsoMap).forEach(function(tsoId) {
      const item = tsoMap[tsoId];
      const rsmKey = normalizeComparableValue(item.rsmId || item.rsmName);
      if (!rsmKey) {
        return;
      }

      if (!rsmOptionMap[rsmKey]) {
        rsmOptionMap[rsmKey] = {
          key: rsmKey,
          id: item.rsmId || "",
          name: item.rsmName || item.rsmId || ""
        };
      }
    });

    const pendingTSOs = Object.keys(tsoMap)
      .filter(function(tsoId) {
        return !submittedTSOIds[tsoId];
      })
      .map(function(tsoId) {
        return tsoMap[tsoId];
      })
      .sort(function(a, b) {
        return a.name.localeCompare(b.name);
      })
      .map(function(item, index) {
        return {
          serial: index + 1,
          id: item.id,
          name: item.name,
          rsmKey: normalizeComparableValue(item.rsmId || item.rsmName),
          rsmId: item.rsmId || "",
          rsmName: item.rsmName || "",
          lastCollectionDate: item.lastCollectionDate || "Never"
        };
      });

    return {
      selectedDate: targetDate,
      totalTSO: totalTSO,
      submittedTSO: submittedTSO,
      pendingTSO: pendingTSO,
      compliance: compliance,
      rsmOptions: Object.keys(rsmOptionMap).map(function(key) {
        return rsmOptionMap[key];
      }).sort(function(a, b) {
        return a.name.localeCompare(b.name);
      }),
      pendingTSOs: pendingTSOs
    };
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    return {
      selectedDate: "",
      totalTSO: 0,
      submittedTSO: 0,
      pendingTSO: 0,
      compliance: 0,
      rsmOptions: [],
      pendingTSOs: []
    };
  }
}

function isActiveHierarchyTSO(row, hierarchyContext) {
  if (!hierarchyContext || !hierarchyContext.headerMap || hierarchyContext.headerMap.activeFlag === undefined) {
    return true;
  }

  const normalized = normalizeComparableValue(getRowValue(row, "activeFlag")).toLowerCase();
  if (!normalized) {
    return true;
  }

  return ["active", "yes", "y", "true", "1", "enabled"].indexOf(normalized) !== -1;
}

function getHierarchyDisplayValue(hierarchyContext, rowOffset, candidateHeaders) {
  if (!hierarchyContext || !Array.isArray(candidateHeaders) || candidateHeaders.length === 0) {
    return "";
  }

  const headerValues = hierarchyContext.headerValues || [];
  const rowValues = hierarchyContext.values && hierarchyContext.values[hierarchyContext.headerRowIndex + 1 + rowOffset];
  if (!rowValues) {
    return "";
  }

  const normalizedCandidates = candidateHeaders.map(normalizeHeaderName);
  for (let i = 0; i < headerValues.length; i++) {
    const normalizedHeader = normalizeHeaderName(headerValues[i]);
    if (normalizedCandidates.indexOf(normalizedHeader) === -1) {
      continue;
    }

    const value = rowValues[i];
    if (value !== null && value !== undefined && String(value).trim()) {
      return String(value).trim();
    }
  }

  return "";
}

function getEntryData(user, type, selectedDate) {
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const hierarchyContext = getSheetContext("Hierarchy", ss, {
      moduleName: type + " Entry Hierarchy"
    });
    const dataContext = getDataSheetContext(ss, {
      moduleName: type + " Entry Data",
      requiredKeys: type === "Collection" ? ["bank"] : []
    });
    let dealerMap = {};
    let rsmId = "";
    let asmId = "";

    for (let i = 0; i < hierarchyContext.rows.length; i++) {
      const row = hierarchyContext.rows[i];
      if (String(getRowValue(row, "tsmId")) !== String(user.id)) {
        continue;
      }

      const dealerName = getRowValue(row, "dealerName");
      if (!dealerMap[dealerName]) {
        dealerMap[dealerName] = {
          name: dealerName,
          code: getOptionalTrimmedValue(row, "dealerCode"),
          srName: getOptionalTrimmedValue(row, "srName")
        };
      } else {
        if (!dealerMap[dealerName].code) {
          dealerMap[dealerName].code = getOptionalTrimmedValue(row, "dealerCode");
        }
        if (!dealerMap[dealerName].srName) {
          dealerMap[dealerName].srName = getOptionalTrimmedValue(row, "srName");
        }
      }

      asmId = getRowValue(row, "asmId");
      rsmId = getRowValue(row, "rsmId");
    }

    const dealers = Object.keys(dealerMap).map(function(name) {
      return dealerMap[name];
    });
    let banks = ["Cash"];

    const todayStr = formatSheetDate(new Date());
    let targetDateStr = todayStr;
    if (type === "Projection") {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      targetDateStr = formatSheetDate(tomorrow);
    } else if (type === "Collection") {
      const normalizedSelectedDate = normalizeComparableValue(selectedDate);
      if (/^\d{4}-\d{2}-\d{2}$/.test(normalizedSelectedDate) && normalizedSelectedDate <= todayStr) {
        targetDateStr = normalizedSelectedDate;
      }
    }

    if (type === "Collection") {
      try {
        banks = getCollectionBanks(ss);
      } catch (error) {
        if (isSchemaValidationError(error)) {
          return {
            dealers: dealers,
            existing: {},
            userMeta: { asm: asmId, rsm: rsmId },
            targetDate: todayStr,
            displayDate: "Today (" + todayStr + ")",
            banks: ["Cash"],
            dealerCollectionThisMonth: {},
            secondaryData: { totalSecondaryThisMonth: 0, dealerSecondary: {}, dealerNames: [] },
            error: error.message
          };
        }
        throw error;
      }
    }

    let existingMap = {};

    for (let i = 0; i < dataContext.rows.length; i++) {
      const row = dataContext.rows[i];
      const rowDate = formatSheetDate(getRowValue(row, "businessDate"));
      if (!rowDate) {
        continue;
      }

      const rowTsm = String(getRowValue(row, "tsmId"));
      const dealerName = getRowValue(row, "dealerName");
      const rowType = getRowValue(row, "type");
      const amount = toNumber(getRowValue(row, "amount"));
      const bank = getRowValue(row, "bank");
      const status = getEffectiveDataStatus(row);

      if (rowTsm !== String(user.id)) {
        continue;
      }

      if (type === "Collection" && rowDate === todayStr && rowType === "Projection") {
        if (!existingMap[dealerName]) {
          existingMap[dealerName] = { target: 0, current: 0, bank: bank || "" };
        }
        existingMap[dealerName].target += amount;
      }

      if (rowDate === targetDateStr && rowType === type) {
        if (!existingMap[dealerName]) {
          existingMap[dealerName] = { target: 0, current: 0, bank: "", locked: false, status: "" };
        }
        existingMap[dealerName].current += amount;
        if (type === "Collection" && bank) {
          existingMap[dealerName].bank = bank;
        }
        if (isSubmittedStatus(status)) {
          existingMap[dealerName].locked = true;
          existingMap[dealerName].status = "Submitted";
        }
      }
    }

    let dealerCollectionThisMonth = {};
    let secondaryData = { totalSecondaryThisMonth: 0, dealerSecondary: {}, dealerNames: [] };

    if (user.role === "TSM") {
      dealerCollectionThisMonth = getDealerCollectionThisMonth(user, ss);
      secondaryData = getSecondaryData(user, ss);
    }

    return {
      dealers: dealers,
      existing: existingMap,
      userMeta: { asm: asmId, rsm: rsmId },
      targetDate: targetDateStr,
      displayDate: type === "Projection" ? "Tomorrow (" + targetDateStr + ")" : "Today (" + targetDateStr + ")",
      banks: banks,
      dealerCollectionThisMonth: dealerCollectionThisMonth,
      secondaryData: secondaryData
    };
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    return {
      dealers: [],
      existing: {},
      userMeta: { asm: "", rsm: "" },
      targetDate: "",
      displayDate: "",
      banks: ["Cash"],
      dealerCollectionThisMonth: {},
      secondaryData: { totalSecondaryThisMonth: 0, dealerSecondary: {}, dealerNames: [] }
    };
  }
}

function getCollectionBanks(ss) {
  const hierarchyContext = getSheetContext("Hierarchy", ss, {
    moduleName: "Collection Bank Loader",
    requiredKeys: ["bankName"]
  });

  const dedupedBanks = {};
  for (let i = 0; i < hierarchyContext.rows.length; i++) {
    const rawBankName = getOptionalTrimmedValue(hierarchyContext.rows[i], "bankName");
    if (!rawBankName) {
      continue;
    }

    const normalizedKey = normalizeComparableValue(rawBankName).toLowerCase();
    if (!normalizedKey || normalizedKey === "cash") {
      continue;
    }

    if (!dedupedBanks[normalizedKey]) {
      dedupedBanks[normalizedKey] = rawBankName;
    }
  }

  const banks = Object.keys(dedupedBanks).map(function(key) {
    return dedupedBanks[key];
  }).sort(function(a, b) {
    return a.localeCompare(b);
  });

  banks.unshift("Cash");
  return banks;
}

function getSubmittableDealerMap(ss, user) {
  const hierarchyContext = getSheetContext("Hierarchy", ss, {
    moduleName: "Transaction Dealer Validation"
  });
  const dealerMap = {};
  const tsmId = String(user.id);

  for (let i = 0; i < hierarchyContext.rows.length; i++) {
    const row = hierarchyContext.rows[i];
    if (String(getRowValue(row, "tsmId")) !== tsmId) {
      continue;
    }
    if (!isActiveHierarchyTSO(row, hierarchyContext)) {
      continue;
    }

    const dealerName = getOptionalTrimmedValue(row, "dealerName");
    if (!dealerName) {
      continue;
    }

    if (!dealerMap[dealerName]) {
      dealerMap[dealerName] = {
        name: dealerName,
        rsmId: getOptionalTrimmedValue(row, "rsmId"),
        asmId: getOptionalTrimmedValue(row, "asmId")
      };
    } else {
      if (!dealerMap[dealerName].rsmId) {
        dealerMap[dealerName].rsmId = getOptionalTrimmedValue(row, "rsmId");
      }
      if (!dealerMap[dealerName].asmId) {
        dealerMap[dealerName].asmId = getOptionalTrimmedValue(row, "asmId");
      }
    }
  }

  return dealerMap;
}

function submitTransaction(formObject, user, contextType, meta) {
  // NOTE: `meta` (rsm/asm) is intentionally ignored. The RSM/ASM stamped on
  // each record is derived server-side from the Hierarchy sheet below, so a
  // tampered client cannot re-assign a submission to another manager.
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const dataContext = getDataSheetContext(ss, {
      moduleName: contextType + " Submission",
      requiredKeys: ["txId", "createdAt", "rsmId", "asmId"].concat(contextType === "Collection" ? ["bank"] : [])
    });

    const submittedDate = normalizeComparableValue(formObject && formObject.dateVal);
    let dateStr = "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(submittedDate)) {
      dateStr = submittedDate;
    } else {
      let targetDate = new Date();
      if (contextType === "Projection") {
        targetDate.setDate(targetDate.getDate() + 1);
      }
      dateStr = formatSheetDate(targetDate);
    }

    let newRows = [];
    let count = 0;
    const lockedEntries = getLockedSubmittedEntryMap(dataContext, String(user.id), contextType, dateStr);
    const validBanks = contextType === "Collection" ? getCollectionBanks(ss) : [];
    const validBankLookup = {};
    validBanks.forEach(function(bankName) {
      validBankLookup[normalizeComparableValue(bankName).toLowerCase()] = true;
    });
    // Dealers this user may submit for, with the RSM/ASM from the Hierarchy
    // sheet. Anything else in the form is rejected, never written.
    const submittableDealers = getSubmittableDealerMap(ss, user);

    for (let key in formObject) {
      if (!formObject.hasOwnProperty(key) || key.indexOf("amount_") !== 0) {
        continue;
      }

      const dealerName = key.replace("amount_", "");
      const amount = parseFloat(formObject[key]) || 0;
      const bankKey = "bank_" + dealerName;
      let bank = formObject[bankKey] || "";

      if (amount <= 0) {
        bank = "";
      }

      if (amount > 0) {
        // Reject dealers that are not in this TSM's active Hierarchy rows:
        // unknown names, invented names, and other TSMs' dealers must never
        // reach the Data sheet. Store the canonical Hierarchy spelling so
        // near-duplicate dealer names cannot pile up in reports.
        const dealerEntry = submittableDealers[normalizeComparableValue(dealerName)];
        if (!dealerEntry) {
          return {
            status: "validation_error",
            message: "এই ডিলারের জন্য এন্ট্রি দেওয়া যাবে না।",
            field: "amount_" + dealerName,
            dealerName: dealerName
          };
        }
        const canonicalDealerName = dealerEntry.name;

        if (lockedEntries[canonicalDealerName]) {
          return {
            status: "locked",
            message: "এই এন্ট্রি ইতোমধ্যে জমা হয়েছে।\nপরিবর্তন করা যাবে না।"
          };
        }

        if (contextType === "Collection") {
          const normalizedBank = normalizeComparableValue(bank);
          if (!normalizedBank) {
            return {
              status: "validation_error",
              message: "অনুগ্রহ করে Cash অথবা একটি Bank নির্বাচন করুন।",
              field: bankKey,
              dealerName: dealerName
            };
          }

          if (!validBankLookup[normalizedBank.toLowerCase()]) {
            return {
              status: "validation_error",
              message: "অনুগ্রহ করে Cash অথবা একটি Bank নির্বাচন করুন।",
              field: bankKey,
              dealerName: dealerName
            };
          }

          bank = normalizedBank;
        }

        const txId = (contextType === "Projection" ? "PRJ" : "COL") +
          "_" + Date.now() +
          "_" + Math.random().toString(36).substr(2, 5).toUpperCase();

        const record = {
          txId: txId,
          businessDate: dateStr,
          type: contextType,
          tsmId: String(user.id),
          rsmId: dealerEntry.rsmId,
          asmId: dealerEntry.asmId,
          dealerName: canonicalDealerName,
          amount: amount,
          createdAt: new Date(),
          bank: bank,
          status: "Submitted",
          submittedBy: String(user.id),
          submittedAt: new Date()
        };

        newRows.push(buildWriteRow(dataContext, record));
        count++;
      }
    }

    if (newRows.length > 0) {
      const sheet = dataContext.sheet;
      const startRow = Math.max(sheet.getLastRow() + 1, dataContext.headerRowIndex + 2);
      sheet.getRange(startRow, 1, newRows.length, dataContext.headerValues.length).setValues(newRows);
      SpreadsheetApp.flush();

      return {
        status: "success",
        count: count,
        message: "Successfully submitted " + count + " entries"
      };
    }

    return {
      status: "warning",
      message: "No valid amounts entered"
    };
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    console.error("Submission error:", error.toString());
    return {
      status: "error",
      message: "Error: " + error.message
    };
  } finally {
    try {
      lock.releaseLock();
    } catch (error) {}
  }
}

function getDealerWiseComparison(user, expandedID) {
  try {
    const todayStr = formatSheetDate(new Date());
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const dataContext = getSheetContext("Data", ss, {
      moduleName: "Dealer Comparison Data",
      requiredKeys: ["rsmId", "asmId"]
    });
    const hierarchyContext = getSheetContext("Hierarchy", ss, {
      moduleName: "Dealer Comparison Hierarchy"
    });
    const hierarchyScope = getHierarchyScope(user, ss);
    const allowedTSMs = hierarchyScope.allowedTSMs;

    let roleWiseMap = {};
    let tsmDealerCount = {};
    let rsmTSMMap = {};
    let asmRSMMap = {};

    for (let i = 0; i < hierarchyContext.rows.length; i++) {
      const row = hierarchyContext.rows[i];
      const tsmId = String(getRowValue(row, "tsmId"));
      const rsmId = String(getRowValue(row, "rsmId"));
      const asmId = String(getRowValue(row, "asmId"));
      const dealerName = getRowValue(row, "dealerName");

      if (!allowedTSMs.includes(tsmId)) {
        continue;
      }

      if (!tsmDealerCount[tsmId]) {
        tsmDealerCount[tsmId] = new Set();
      }
      tsmDealerCount[tsmId].add(dealerName);

      if (!rsmTSMMap[rsmId]) {
        rsmTSMMap[rsmId] = new Set();
      }
      rsmTSMMap[rsmId].add(tsmId);

      if (!asmRSMMap[asmId]) {
        asmRSMMap[asmId] = new Set();
      }
      asmRSMMap[asmId].add(rsmId);
    }

    for (let i = 0; i < dataContext.rows.length; i++) {
      const row = dataContext.rows[i];
      const rowDate = formatSheetDate(getRowValue(row, "businessDate"));
      if (rowDate !== todayStr) {
        continue;
      }

      const type = getRowValue(row, "type");
      const tsmId = String(getRowValue(row, "tsmId"));
      const rsmId = String(getRowValue(row, "rsmId"));
      const asmId = String(getRowValue(row, "asmId"));
      const dealerName = getRowValue(row, "dealerName");
      const amount = toNumber(getRowValue(row, "amount"));

      if (!allowedTSMs.includes(tsmId)) {
        continue;
      }

      if (expandedID) {
        if (user.role === "ASM" && rsmId !== expandedID) {
          continue;
        }
        if (user.role === "Admin" && asmId !== expandedID) {
          continue;
        }
      }

      let roleKey = "";
      if (user.role === "TSM") {
        roleKey = dealerName;
      } else if (user.role === "RSM") {
        roleKey = tsmId;
      } else if (user.role === "ASM") {
        roleKey = expandedID ? tsmId : rsmId;
      } else if (user.role === "Admin") {
        roleKey = expandedID ? rsmId : asmId;
      }

      if (!roleKey) {
        continue;
      }

      if (!roleWiseMap[roleKey]) {
        let dealerCount = 0;
        let tsmCount = 0;
        let rsmCount = 0;

        if (user.role === "RSM") {
          dealerCount = tsmDealerCount[tsmId] ? tsmDealerCount[tsmId].size : 0;
        } else if (user.role === "ASM") {
          if (expandedID) {
            dealerCount = tsmDealerCount[tsmId] ? tsmDealerCount[tsmId].size : 0;
          } else {
            tsmCount = rsmTSMMap[rsmId] ? rsmTSMMap[rsmId].size : 0;
          }
        } else if (user.role === "Admin") {
          if (expandedID) {
            tsmCount = rsmTSMMap[roleKey] ? rsmTSMMap[roleKey].size : 0;
          } else {
            rsmCount = asmRSMMap[asmId] ? asmRSMMap[asmId].size : 0;
          }
        }

        roleWiseMap[roleKey] = {
          name: roleKey,
          dealerCount: dealerCount,
          tsmCount: tsmCount,
          rsmCount: rsmCount,
          projection: 0,
          collection: 0,
          rsmId: rsmId,
          asmId: asmId,
          tsmId: tsmId
        };
      }

      if (type === "Projection") roleWiseMap[roleKey].projection += amount;
      if (type === "Collection") roleWiseMap[roleKey].collection += amount;
    }

    const roleWise = Object.keys(roleWiseMap).map(function(key) {
      const item = roleWiseMap[key];
      const gap = item.projection - item.collection;

      return {
        name: item.name,
        dealerCount: item.dealerCount,
        tsmCount: item.tsmCount,
        rsmCount: item.rsmCount,
        projection: item.projection,
        collection: item.collection,
        gap: gap,
        completion: item.projection > 0 ? (item.collection / item.projection * 100) : 0,
        rsmId: item.rsmId,
        asmId: item.asmId,
        tsmId: item.tsmId
      };
    });

    let dealerWise = [];
    if (user.role === "TSM") {
      let dealerMap = {};

      for (let i = 0; i < dataContext.rows.length; i++) {
        const row = dataContext.rows[i];
        const rowDate = formatSheetDate(getRowValue(row, "businessDate"));
        if (rowDate !== todayStr) {
          continue;
        }

        const type = getRowValue(row, "type");
        const tsmId = String(getRowValue(row, "tsmId"));
        const dealerName = getRowValue(row, "dealerName");
        const amount = toNumber(getRowValue(row, "amount"));

        if (tsmId !== String(user.id)) {
          continue;
        }

        if (!dealerMap[dealerName]) {
          dealerMap[dealerName] = {
            dealer: dealerName,
            projection: 0,
            collection: 0
          };
        }

        if (type === "Projection") dealerMap[dealerName].projection += amount;
        if (type === "Collection") dealerMap[dealerName].collection += amount;
      }

      dealerWise = Object.keys(dealerMap).map(function(key) {
        const item = dealerMap[key];
        const gap = item.projection - item.collection;
        return {
          dealer: item.dealer,
          projection: item.projection,
          collection: item.collection,
          gap: gap,
          completion: item.projection > 0 ? (item.collection / item.projection * 100) : 0
        };
      });
    }

    return {
      dealerWise: dealerWise,
      roleWise: roleWise,
      userRole: user.role,
      expandedID: expandedID || null
    };
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    return {
      dealerWise: [],
      roleWise: [],
      userRole: user.role,
      expandedID: null
    };
  }
}

function getBankReportRSMOptions(user) {
  if (user.role !== "Admin") {
    return [];
  }

  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const rsmLabelMap = getBankReportRSMLabelMap(ss);

    return Object.keys(rsmLabelMap).sort(function(a, b) {
      return a.localeCompare(b);
    });
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    return [];
  }
}

function getBankWiseReport(user, selectedBank, filterOptions) {
  if (user.role !== "Admin") {
    return { error: "Access denied" };
  }

  try {
    const todayStr = formatSheetDate(new Date());
    const normalizedFilter = normalizeBankReportFilter(filterOptions, todayStr);
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const selectedRSM = normalizeComparableValue(filterOptions && filterOptions.rsm);
    const rsmLabelMap = getBankReportRSMLabelMap(ss);
    const allowedRSMIds = selectedRSM && selectedRSM !== "all" ? (rsmLabelMap[selectedRSM] || []) : null;
    const dataContext = getSheetContext("Data", ss, {
      moduleName: "Bank Report",
      requiredKeys: ["rsmId", "bank"]
    });

    let bankWiseData = {};
    let rsmWiseData = {};

    for (let i = 0; i < dataContext.rows.length; i++) {
      const row = dataContext.rows[i];
      const rowDate = formatSheetDate(getRowValue(row, "businessDate"));
      const type = getRowValue(row, "type");
      const rsmId = getRowValue(row, "rsmId");
      const bank = getRowValue(row, "bank") || "Not Selected";
      const amount = toNumber(getRowValue(row, "amount"));

      if (allowedRSMIds && allowedRSMIds.indexOf(String(rsmId)) === -1) {
        continue;
      }

      if (matchesBankReportFilter(rowDate, normalizedFilter) && type === "Collection" && amount > 0) {
        if (!selectedBank) {
          if (!bankWiseData[bank]) {
            bankWiseData[bank] = { total: 0, count: 0 };
          }
          bankWiseData[bank].total += amount;
          bankWiseData[bank].count += 1;
        } else if (bank === selectedBank) {
          if (!rsmWiseData[rsmId]) {
            rsmWiseData[rsmId] = { total: 0, count: 0, rsmId: rsmId };
          }
          rsmWiseData[rsmId].total += amount;
          rsmWiseData[rsmId].count += 1;
        }
      }
    }

    const bankSummary = Object.keys(bankWiseData).map(function(bank) {
      return {
        bank: bank,
        total: bankWiseData[bank].total,
        count: bankWiseData[bank].count
      };
    }).sort(function(a, b) {
      return b.total - a.total;
    });

    const rsmSummary = Object.keys(rsmWiseData).map(function(key) {
      return rsmWiseData[key];
    }).sort(function(a, b) {
      return b.total - a.total;
    });

    return {
      bankSummary: bankSummary,
      rsmSummary: rsmSummary,
      selectedBank: selectedBank || null,
      selectedRSM: selectedRSM || "all",
      reportDate: normalizedFilter.label,
      filterType: normalizedFilter.type,
      filterDate: normalizedFilter.date,
      filterMonth: normalizedFilter.month
    };
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    return {
      bankSummary: [],
      rsmSummary: [],
      selectedBank: selectedBank || null,
      selectedRSM: selectedRSM || "all",
      reportDate: "",
      filterType: "today",
      filterDate: "",
      filterMonth: ""
    };
  }
}

function getBankReportRSMLabelMap(ss) {
  const hierarchyContext = getSheetContext("Hierarchy", ss, {
    moduleName: "Bank Report RSM Filter"
  });

  const labelMap = {};
  for (let i = 0; i < hierarchyContext.rows.length; i++) {
    const row = hierarchyContext.rows[i];
    const rsmId = normalizeComparableValue(getRowValue(row, "rsmId"));
    const rsmLabel = getOptionalTrimmedValue(row, "rsmName") || rsmId;

    if (!rsmId || !rsmLabel) {
      continue;
    }

    if (!labelMap[rsmLabel]) {
      labelMap[rsmLabel] = [];
    }

    if (labelMap[rsmLabel].indexOf(rsmId) === -1) {
      labelMap[rsmLabel].push(rsmId);
    }
  }

  return labelMap;
}

function normalizeBankReportFilter(filterOptions, todayStr) {
  const rawType = normalizeComparableValue(filterOptions && filterOptions.type).toLowerCase();
  const type = rawType === "specific_date" || rawType === "monthly" ? rawType : "today";
  const specificDate = normalizeComparableValue(filterOptions && filterOptions.date);
  const month = normalizeComparableValue(filterOptions && filterOptions.month);

  if (type === "monthly" && /^\d{4}-\d{2}$/.test(month)) {
    return {
      type: "monthly",
      date: "",
      month: month,
      label: formatMonthLabelFromKey(month)
    };
  }

  if (type === "specific_date" && /^\d{4}-\d{2}-\d{2}$/.test(specificDate)) {
    return {
      type: "specific_date",
      date: specificDate,
      month: specificDate.substring(0, 7),
      label: specificDate
    };
  }

  return {
    type: "today",
    date: todayStr,
    month: todayStr.substring(0, 7),
    label: todayStr
  };
}

function matchesBankReportFilter(rowDate, filter) {
  if (!rowDate) {
    return false;
  }

  if (filter.type === "specific_date" || filter.type === "today") {
    return rowDate === filter.date;
  }

  if (filter.type === "monthly") {
    return rowDate.substring(0, 7) === filter.month;
  }

  return false;
}

function formatMonthLabelFromKey(monthKey) {
  if (!/^\d{4}-\d{2}$/.test(monthKey)) {
    return monthKey;
  }

  const date = new Date(monthKey + "-01T00:00:00");
  if (isNaN(date.getTime())) {
    return monthKey;
  }

  return Utilities.formatDate(date, TIMEZONE, "MMMM yyyy");
}

function getRSMMonthlyReport(user, month) {
  if (user.role !== "RSM") {
    return [];
  }

  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const hierarchyContext = getSheetContext("Hierarchy", ss, {
      moduleName: "RSM Monthly Report Hierarchy",
      requiredKeys: ["secondarySales"]
    });
    const dataContext = getSheetContext("Data", ss, {
      moduleName: "RSM Monthly Report Data"
    });
    const tsmMap = {};

    for (let i = 0; i < hierarchyContext.rows.length; i++) {
      const row = hierarchyContext.rows[i];
      const rsmId = String(getRowValue(row, "rsmId"));
      const tsmId = String(getRowValue(row, "tsmId"));
      const dealerName = getRowValue(row, "dealerName");
      const monthlySales = toNumber(getRowValue(row, "secondarySales"));

      if (rsmId !== String(user.id)) {
        continue;
      }

      if (!tsmMap[tsmId]) {
        tsmMap[tsmId] = {
          tsmId: tsmId,
          tsmName: "TSM-" + tsmId,
          dealersCount: 0,
          monthlySales: 0,
          monthProjection: 0,
          monthCollection: 0,
          dealers: [],
          dealerSet: new Set()
        };
      }

      tsmMap[tsmId].monthlySales += monthlySales;
      tsmMap[tsmId].dealerSet.add(dealerName);
      tsmMap[tsmId].dealers.push({
        name: dealerName,
        monthlySales: monthlySales
      });
    }

    Object.keys(tsmMap).forEach(function(tsmId) {
      tsmMap[tsmId].dealersCount = tsmMap[tsmId].dealerSet.size;
      delete tsmMap[tsmId].dealerSet;
    });

    for (let i = 0; i < dataContext.rows.length; i++) {
      const row = dataContext.rows[i];
      const rowDate = formatSheetDate(getRowValue(row, "businessDate"));
      if (!rowDate || rowDate.substring(0, 7) !== month) {
        continue;
      }

      const tsmId = String(getRowValue(row, "tsmId"));
      const type = getRowValue(row, "type");
      const amount = toNumber(getRowValue(row, "amount"));

      if (tsmMap[tsmId]) {
        if (type === "Projection") {
          tsmMap[tsmId].monthProjection += amount;
        } else if (type === "Collection") {
          tsmMap[tsmId].monthCollection += amount;
        }
      }
    }

    return Object.keys(tsmMap).map(function(tsmId) {
      const tsm = tsmMap[tsmId];
      const gap = tsm.monthlySales - tsm.monthCollection;
      return {
        tsmId: tsm.tsmId,
        tsmName: tsm.tsmName,
        dealersCount: tsm.dealersCount,
        monthlySales: tsm.monthlySales,
        monthProjection: tsm.monthProjection,
        monthCollection: tsm.monthCollection,
        gap: gap,
        completion: tsm.monthlySales > 0 ? (tsm.monthCollection / tsm.monthlySales * 100) : 0,
        dealers: tsm.dealers
      };
    }).sort(function(a, b) {
      return b.monthlySales - a.monthlySales;
    });
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    console.error("Error in getRSMMonthlyReport:", error);
    return [];
  }
}

function getTSMDealersReport(user, tsmId, month) {
  if (user.role !== "RSM") {
    return [];
  }

  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const hierarchyContext = getSheetContext("Hierarchy", ss, {
      moduleName: "TSM Dealers Report Hierarchy",
      requiredKeys: ["secondarySales"]
    });
    const dataContext = getSheetContext("Data", ss, {
      moduleName: "TSM Dealers Report Data"
    });
    const dealerMap = {};

    for (let i = 0; i < hierarchyContext.rows.length; i++) {
      const row = hierarchyContext.rows[i];
      const rowTsmId = String(getRowValue(row, "tsmId"));
      const dealerName = getRowValue(row, "dealerName");
      const monthlySales = toNumber(getRowValue(row, "secondarySales"));

      if (rowTsmId === String(tsmId) && !dealerMap[dealerName]) {
        dealerMap[dealerName] = {
          dealerName: dealerName,
          monthlySales: monthlySales,
          monthCollection: 0
        };
      }
    }

    for (let i = 0; i < dataContext.rows.length; i++) {
      const row = dataContext.rows[i];
      const rowDate = formatSheetDate(getRowValue(row, "businessDate"));
      if (!rowDate || rowDate.substring(0, 7) !== month) {
        continue;
      }

      const rowTsmId = String(getRowValue(row, "tsmId"));
      const dealerName = getRowValue(row, "dealerName");
      const type = getRowValue(row, "type");
      const amount = toNumber(getRowValue(row, "amount"));

      if (rowTsmId === String(tsmId) && type === "Collection" && dealerMap[dealerName]) {
        dealerMap[dealerName].monthCollection += amount;
      }
    }

    return Object.keys(dealerMap).map(function(key) {
      const dealer = dealerMap[key];
      return {
        dealerName: dealer.dealerName,
        monthlySales: dealer.monthlySales,
        monthCollection: dealer.monthCollection,
        remaining: Math.max(0, dealer.monthlySales - dealer.monthCollection),
        completionRate: dealer.monthlySales > 0 ? (dealer.monthCollection / dealer.monthlySales * 100) : 0
      };
    }).sort(function(a, b) {
      return b.remaining - a.remaining;
    });
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    console.error("Error in getTSMDealersReport:", error);
    return [];
  }
}

function getASMMonthlyReport(user, month) {
  if (user.role !== "ASM") {
    return [];
  }

  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const hierarchyContext = getSheetContext("Hierarchy", ss, {
      moduleName: "ASM Monthly Report Hierarchy",
      requiredKeys: ["secondarySales"]
    });
    const dataContext = getSheetContext("Data", ss, {
      moduleName: "ASM Monthly Report Data"
    });
    const rsmMap = {};
    const tsmToRSMMap = {};

    for (let i = 0; i < hierarchyContext.rows.length; i++) {
      const row = hierarchyContext.rows[i];
      const asmId = String(getRowValue(row, "asmId"));
      const rsmId = String(getRowValue(row, "rsmId"));
      const tsmId = String(getRowValue(row, "tsmId"));
      const dealerName = getRowValue(row, "dealerName");
      const monthlySales = toNumber(getRowValue(row, "secondarySales"));

      if (asmId !== String(user.id)) {
        continue;
      }

      tsmToRSMMap[tsmId] = rsmId;

      if (!rsmMap[rsmId]) {
        rsmMap[rsmId] = {
          rsmId: rsmId,
          rsmName: "RSM-" + rsmId,
          tsmCount: 0,
          dealerCount: 0,
          monthlySales: 0,
          monthProjection: 0,
          monthCollection: 0,
          tsms: {},
          dealerSet: new Set(),
          tsmSet: new Set()
        };
      }

      rsmMap[rsmId].monthlySales += monthlySales;
      rsmMap[rsmId].dealerSet.add(dealerName);
      rsmMap[rsmId].tsmSet.add(tsmId);

      if (!rsmMap[rsmId].tsms[tsmId]) {
        rsmMap[rsmId].tsms[tsmId] = {
          tsmId: tsmId,
          tsmName: "TSM-" + tsmId,
          dealerCount: 0,
          monthlySales: 0,
          monthProjection: 0,
          monthCollection: 0,
          dealers: [],
          dealerSet: new Set()
        };
      }

      rsmMap[rsmId].tsms[tsmId].monthlySales += monthlySales;
      rsmMap[rsmId].tsms[tsmId].dealerSet.add(dealerName);
      rsmMap[rsmId].tsms[tsmId].dealers.push({
        name: dealerName,
        monthlySales: monthlySales
      });
    }

    Object.keys(rsmMap).forEach(function(rsmId) {
      rsmMap[rsmId].dealerCount = rsmMap[rsmId].dealerSet.size;
      rsmMap[rsmId].tsmCount = rsmMap[rsmId].tsmSet.size;
      delete rsmMap[rsmId].dealerSet;
      delete rsmMap[rsmId].tsmSet;

      Object.keys(rsmMap[rsmId].tsms).forEach(function(tsmId) {
        rsmMap[rsmId].tsms[tsmId].dealerCount = rsmMap[rsmId].tsms[tsmId].dealerSet.size;
        delete rsmMap[rsmId].tsms[tsmId].dealerSet;
      });
    });

    for (let i = 0; i < dataContext.rows.length; i++) {
      const row = dataContext.rows[i];
      const rowDate = formatSheetDate(getRowValue(row, "businessDate"));
      if (!rowDate || rowDate.substring(0, 7) !== month) {
        continue;
      }

      const tsmId = String(getRowValue(row, "tsmId"));
      const type = getRowValue(row, "type");
      const amount = toNumber(getRowValue(row, "amount"));
      const rsmId = tsmToRSMMap[tsmId];

      if (rsmId && rsmMap[rsmId]) {
        if (type === "Projection") {
          rsmMap[rsmId].monthProjection += amount;
          if (rsmMap[rsmId].tsms[tsmId]) {
            rsmMap[rsmId].tsms[tsmId].monthProjection += amount;
          }
        } else if (type === "Collection") {
          rsmMap[rsmId].monthCollection += amount;
          if (rsmMap[rsmId].tsms[tsmId]) {
            rsmMap[rsmId].tsms[tsmId].monthCollection += amount;
          }
        }
      }
    }

    return Object.keys(rsmMap).map(function(rsmId) {
      const rsm = rsmMap[rsmId];
      const gap = rsm.monthlySales - rsm.monthCollection;
      const tsmsArray = Object.keys(rsm.tsms).map(function(tsmId) {
        const tsm = rsm.tsms[tsmId];
        const tsmGap = tsm.monthlySales - tsm.monthCollection;
        return {
          tsmId: tsm.tsmId,
          tsmName: tsm.tsmName,
          dealerCount: tsm.dealerCount,
          monthlySales: tsm.monthlySales,
          monthProjection: tsm.monthProjection,
          monthCollection: tsm.monthCollection,
          gap: tsmGap,
          completion: tsm.monthlySales > 0 ? (tsm.monthCollection / tsm.monthlySales * 100) : 0,
          dealers: tsm.dealers
        };
      }).sort(function(a, b) {
        return b.monthlySales - a.monthlySales;
      });

      return {
        rsmId: rsm.rsmId,
        rsmName: rsm.rsmName,
        tsmCount: rsm.tsmCount,
        dealerCount: rsm.dealerCount,
        monthlySales: rsm.monthlySales,
        monthProjection: rsm.monthProjection,
        monthCollection: rsm.monthCollection,
        gap: gap,
        completion: rsm.monthlySales > 0 ? (rsm.monthCollection / rsm.monthlySales * 100) : 0,
        tsms: tsmsArray
      };
    }).sort(function(a, b) {
      return b.monthlySales - a.monthlySales;
    });
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    console.error("Error in getASMMonthlyReport:", error);
    return [];
  }
}

function getRSMTSMReport(user, rsmId, month) {
  if (user.role !== "ASM") {
    return [];
  }

  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const hierarchyContext = getSheetContext("Hierarchy", ss, {
      moduleName: "RSM TSM Report Hierarchy",
      requiredKeys: ["secondarySales"]
    });
    const dataContext = getSheetContext("Data", ss, {
      moduleName: "RSM TSM Report Data"
    });
    const tsmMap = {};

    for (let i = 0; i < hierarchyContext.rows.length; i++) {
      const row = hierarchyContext.rows[i];
      const asmId = String(getRowValue(row, "asmId"));
      const rowRsmId = String(getRowValue(row, "rsmId"));
      const tsmId = String(getRowValue(row, "tsmId"));
      const dealerName = getRowValue(row, "dealerName");
      const monthlySales = toNumber(getRowValue(row, "secondarySales"));

      if (asmId === String(user.id) && rowRsmId === String(rsmId)) {
        if (!tsmMap[tsmId]) {
          tsmMap[tsmId] = {
            tsmId: tsmId,
            tsmName: "TSM-" + tsmId,
            dealerCount: 0,
            monthlySales: 0,
            monthProjection: 0,
            monthCollection: 0,
            dealers: [],
            dealerSet: new Set()
          };
        }

        tsmMap[tsmId].monthlySales += monthlySales;
        tsmMap[tsmId].dealerSet.add(dealerName);
        tsmMap[tsmId].dealers.push({
          name: dealerName,
          monthlySales: monthlySales
        });
      }
    }

    Object.keys(tsmMap).forEach(function(tsmId) {
      tsmMap[tsmId].dealerCount = tsmMap[tsmId].dealerSet.size;
      delete tsmMap[tsmId].dealerSet;
    });

    for (let i = 0; i < dataContext.rows.length; i++) {
      const row = dataContext.rows[i];
      const rowDate = formatSheetDate(getRowValue(row, "businessDate"));
      if (!rowDate || rowDate.substring(0, 7) !== month) {
        continue;
      }

      const tsmId = String(getRowValue(row, "tsmId"));
      const type = getRowValue(row, "type");
      const amount = toNumber(getRowValue(row, "amount"));

      if (tsmMap[tsmId]) {
        if (type === "Projection") {
          tsmMap[tsmId].monthProjection += amount;
        } else if (type === "Collection") {
          tsmMap[tsmId].monthCollection += amount;
        }
      }
    }

    return Object.keys(tsmMap).map(function(tsmId) {
      const tsm = tsmMap[tsmId];
      const gap = tsm.monthlySales - tsm.monthCollection;
      return {
        tsmId: tsm.tsmId,
        tsmName: tsm.tsmName,
        dealerCount: tsm.dealerCount,
        monthlySales: tsm.monthlySales,
        monthProjection: tsm.monthProjection,
        monthCollection: tsm.monthCollection,
        gap: gap,
        completion: tsm.monthlySales > 0 ? (tsm.monthCollection / tsm.monthlySales * 100) : 0,
        dealers: tsm.dealers
      };
    }).sort(function(a, b) {
      return b.monthlySales - a.monthlySales;
    });
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    console.error("Error in getRSMTSMReport:", error);
    return [];
  }
}

function getASMTSMDealersReport(user, rsmId, tsmId, month) {
  if (user.role !== "ASM") {
    return [];
  }

  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const hierarchyContext = getSheetContext("Hierarchy", ss, {
      moduleName: "ASM TSM Dealers Report Hierarchy",
      requiredKeys: ["secondarySales"]
    });
    const dataContext = getSheetContext("Data", ss, {
      moduleName: "ASM TSM Dealers Report Data"
    });
    const dealerMap = {};

    for (let i = 0; i < hierarchyContext.rows.length; i++) {
      const row = hierarchyContext.rows[i];
      const asmId = String(getRowValue(row, "asmId"));
      const rowRsmId = String(getRowValue(row, "rsmId"));
      const rowTsmId = String(getRowValue(row, "tsmId"));
      const dealerName = getRowValue(row, "dealerName");
      const monthlySales = toNumber(getRowValue(row, "secondarySales"));

      if (asmId === String(user.id) && rowRsmId === String(rsmId) && rowTsmId === String(tsmId)) {
        if (!dealerMap[dealerName]) {
          dealerMap[dealerName] = {
            dealerName: dealerName,
            monthlySales: monthlySales,
            monthCollection: 0
          };
        }
      }
    }

    for (let i = 0; i < dataContext.rows.length; i++) {
      const row = dataContext.rows[i];
      const rowDate = formatSheetDate(getRowValue(row, "businessDate"));
      if (!rowDate || rowDate.substring(0, 7) !== month) {
        continue;
      }

      const rowTsmId = String(getRowValue(row, "tsmId"));
      const dealerName = getRowValue(row, "dealerName");
      const type = getRowValue(row, "type");
      const amount = toNumber(getRowValue(row, "amount"));

      if (rowTsmId === String(tsmId) && type === "Collection" && dealerMap[dealerName]) {
        dealerMap[dealerName].monthCollection += amount;
      }
    }

    return Object.keys(dealerMap).map(function(key) {
      const dealer = dealerMap[key];
      return {
        dealerName: dealer.dealerName,
        monthlySales: dealer.monthlySales,
        monthCollection: dealer.monthCollection,
        remaining: Math.max(0, dealer.monthlySales - dealer.monthCollection),
        completionRate: dealer.monthlySales > 0 ? (dealer.monthCollection / dealer.monthlySales * 100) : 0
      };
    }).sort(function(a, b) {
      return b.remaining - a.remaining;
    });
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    console.error("Error in getASMTSMDealersReport:", error);
    return [];
  }
}

function getAccessibleDealers(user) {
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const hierarchyContext = getSheetContext("Hierarchy", ss, {
      moduleName: "Accessible Dealers"
    });
    const allowedTSMs = getHierarchyScope(user, ss).allowedTSMs;
    const dealerMap = {};

    for (let i = 0; i < hierarchyContext.rows.length; i++) {
      const row = hierarchyContext.rows[i];
      const tsmId = String(getRowValue(row, "tsmId"));
      const dealerName = getOptionalTrimmedValue(row, "dealerName");

      if (!dealerName || !allowedTSMs.includes(tsmId)) {
        continue;
      }

      if (!dealerMap[dealerName]) {
        dealerMap[dealerName] = true;
      }
    }

    return Object.keys(dealerMap).sort(function(a, b) {
      return a.localeCompare(b);
    });
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    return [];
  }
}

function getHierarchyScope(user, ss) {
  try {
    const hierarchyContext = getSheetContext("Hierarchy", ss, {
      moduleName: "Hierarchy Scope"
    });
    let allowedTSMs = [];

    for (let i = 0; i < hierarchyContext.rows.length; i++) {
      const row = hierarchyContext.rows[i];
      const asmId = String(getRowValue(row, "asmId"));
      const rsmId = String(getRowValue(row, "rsmId"));
      const tsmId = String(getRowValue(row, "tsmId"));

      if (user.role === "Admin") {
        allowedTSMs.push(tsmId);
      } else if (user.role === "ASM" && asmId === String(user.id)) {
        allowedTSMs.push(tsmId);
      } else if (user.role === "RSM" && rsmId === String(user.id)) {
        allowedTSMs.push(tsmId);
      } else if (user.role === "TSM" && tsmId === String(user.id)) {
        allowedTSMs.push(tsmId);
      }
    }

    return { allowedTSMs: uniqueValues(allowedTSMs) };
  } catch (error) {
    if (isSchemaValidationError(error)) {
      throw error;
    }
    return { allowedTSMs: [] };
  }
}

function getSheetContext(sheetName, ss, options) {
  const spreadsheet = ss || SpreadsheetApp.openById(SHEET_ID);
  const contextOptions = options || {};
  contextOptions.sheetName = sheetName;
  const sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    throwSchemaValidationError("Required sheet was not found.", contextOptions.moduleName, sheetName);
  }

  const values = sheet.getDataRange().getValues();
  const schema = SHEET_SCHEMAS[sheetName];
  if (!schema) {
    throw new Error("No schema configured for sheet: " + sheetName);
  }

  const requiredKeys = resolveRequiredKeys(schema, contextOptions);
  const headerRowIndex = detectHeaderRowIndex(values, schema, requiredKeys, contextOptions);
  const headerValues = values[headerRowIndex] || [];
  validateDuplicateHeaders(headerValues, sheetName, contextOptions.moduleName);
  const headerMap = buildHeaderMap(headerValues, schema.aliases);
  validateRequiredHeaders({
    headerMap: headerMap,
    sheetName: sheetName,
    moduleName: contextOptions.moduleName
  }, requiredKeys);

  const rows = [];
  for (let i = headerRowIndex + 1; i < values.length; i++) {
    rows.push(createRowObject(values[i], headerMap));
  }

  return {
    sheet: sheet,
    sheetName: sheetName,
    values: values,
    rows: rows,
    headerRowIndex: headerRowIndex,
    headerValues: headerValues,
    headerMap: headerMap,
    requiredKeys: requiredKeys,
    optionalKeys: schema.optionalKeys || []
  };
}

function getDataSheetContext(ss, options) {
  const spreadsheet = ss || SpreadsheetApp.openById(SHEET_ID);
  let context = getSheetContext("Data", spreadsheet, options);

  if (hasMissingDataAuditHeaders(context)) {
    ensureDataAuditColumns(context);
    context = getSheetContext("Data", spreadsheet, options);
  }

  return context;
}

function hasMissingDataAuditHeaders(dataContext) {
  return (
    dataContext.headerMap.status === undefined ||
    dataContext.headerMap.submittedBy === undefined ||
    dataContext.headerMap.submittedAt === undefined
  );
}

function ensureDataAuditColumns(dataContext) {
  if (!dataContext || !dataContext.sheet) {
    return;
  }

  const missingHeaders = [];
  if (dataContext.headerMap.status === undefined) {
    missingHeaders.push("Status");
  }
  if (dataContext.headerMap.submittedBy === undefined) {
    missingHeaders.push("Submitted_By");
  }
  if (dataContext.headerMap.submittedAt === undefined) {
    missingHeaders.push("Submitted_At");
  }

  if (missingHeaders.length === 0) {
    return;
  }

  const startColumn = Math.max(dataContext.sheet.getLastColumn(), dataContext.headerValues.length) + 1;
  dataContext.sheet
    .getRange(dataContext.headerRowIndex + 1, startColumn, 1, missingHeaders.length)
    .setValues([missingHeaders]);
}

function detectHeaderRowIndex(values, schema, requiredKeys, options) {
  if (!values || values.length === 0) {
    throwSchemaValidationError("Unable to detect headers because the sheet is empty.", options && options.moduleName, options && options.sheetName);
  }

  const scanLimit = Math.min(values.length, (options && options.maxScanDepth) || values.length);
  let bestIndex = -1;
  let bestRequiredMatches = -1;
  let bestTotalMatches = -1;
  let bestAliasWeight = Number.POSITIVE_INFINITY;

  for (let i = 0; i < scanLimit; i++) {
    const row = values[i] || [];
    const rowAnalysis = analyzeHeaderRow(row, schema, requiredKeys);

    if (
      rowAnalysis.requiredMatches > bestRequiredMatches ||
      (rowAnalysis.requiredMatches === bestRequiredMatches && rowAnalysis.totalMatches > bestTotalMatches) ||
      (
        rowAnalysis.requiredMatches === bestRequiredMatches &&
        rowAnalysis.totalMatches === bestTotalMatches &&
        rowAnalysis.aliasWeight < bestAliasWeight
      )
    ) {
      bestIndex = i;
      bestRequiredMatches = rowAnalysis.requiredMatches;
      bestTotalMatches = rowAnalysis.totalMatches;
      bestAliasWeight = rowAnalysis.aliasWeight;
    }
  }

  if (bestIndex === -1 || bestRequiredMatches <= 0) {
    const missingLabel = requiredKeys.length > 0 ? requiredKeys.join(", ") : "configured headers";
    throwSchemaValidationError(
      "Header row could not be detected within the first " + scanLimit + " rows. Expected headers for: " + missingLabel + ".",
      options && options.moduleName,
      options && options.sheetName
    );
  }

  return bestIndex;
}

function buildHeaderMap(headerRow, aliases) {
  const normalizedHeaderMap = {};
  for (let i = 0; i < headerRow.length; i++) {
    const normalized = normalizeHeaderName(headerRow[i]);
    if (normalized && normalizedHeaderMap[normalized] === undefined) {
      normalizedHeaderMap[normalized] = i;
    }
  }

  const headerMap = {};
  Object.keys(aliases).forEach(function(key) {
    const possibleHeaders = aliases[key];
    for (let i = 0; i < possibleHeaders.length; i++) {
      const normalizedAlias = normalizeHeaderName(possibleHeaders[i]);
      if (normalizedHeaderMap[normalizedAlias] !== undefined) {
        headerMap[key] = normalizedHeaderMap[normalizedAlias];
        break;
      }
    }
  });

  return headerMap;
}

function analyzeHeaderRow(row, schema, requiredKeys) {
  const normalizedCells = row.map(normalizeHeaderName);
  let requiredMatches = 0;
  let totalMatches = 0;
  let aliasWeight = 0;

  Object.keys(schema.aliases).forEach(function(key) {
    const aliasIndex = getMatchedAliasIndex(normalizedCells, schema.aliases[key]);
    if (aliasIndex !== -1) {
      totalMatches++;
      aliasWeight += aliasIndex;
      if (requiredKeys.indexOf(key) !== -1) {
        requiredMatches++;
      }
    }
  });

  return {
    requiredMatches: requiredMatches,
    totalMatches: totalMatches,
    aliasWeight: aliasWeight
  };
}

function getMatchedAliasIndex(normalizedCells, aliases) {
  for (let i = 0; i < aliases.length; i++) {
    if (normalizedCells.indexOf(normalizeHeaderName(aliases[i])) !== -1) {
      return i;
    }
  }
  return -1;
}

function validateDuplicateHeaders(headerRow, sheetName, moduleName) {
  const normalizedToOriginals = {};

  for (let i = 0; i < headerRow.length; i++) {
    const original = String(headerRow[i] || "").trim();
    const normalized = normalizeHeaderName(original);
    if (!normalized) {
      continue;
    }

    if (!normalizedToOriginals[normalized]) {
      normalizedToOriginals[normalized] = [];
    }
    normalizedToOriginals[normalized].push(original || "(blank)");
  }

  const duplicates = Object.keys(normalizedToOriginals).filter(function(key) {
    return normalizedToOriginals[key].length > 1;
  }).map(function(key) {
    return '"' + normalizedToOriginals[key][0] + '"';
  });

  if (duplicates.length > 0) {
    throwSchemaValidationError(
      "Duplicate headers detected: " + duplicates.join(", ") + ". Remove duplicates before continuing.",
      moduleName,
      sheetName
    );
  }
}

function createRowObject(rowValues, headerMap) {
  const row = {};
  Object.keys(headerMap).forEach(function(key) {
    row[key] = rowValues[headerMap[key]];
  });
  return row;
}

function buildWriteRow(sheetContext, record) {
  const row = new Array(sheetContext.headerValues.length).fill("");
  Object.keys(record).forEach(function(key) {
    if (sheetContext.headerMap[key] !== undefined) {
      row[sheetContext.headerMap[key]] = record[key];
    }
  });
  return row;
}

function validateRequiredHeaders(sheetContext, requiredKeys) {
  const missingKeys = requiredKeys.filter(function(key) {
    return sheetContext.headerMap[key] === undefined;
  });

  if (missingKeys.length > 0) {
    throwSchemaValidationError(
      "Missing required headers: " + missingKeys.join(", ") + ".",
      sheetContext.moduleName,
      sheetContext.sheetName
    );
  }
}

function resolveRequiredKeys(schema, options) {
  const baseRequiredKeys = schema.requiredKeys || [];
  const extraRequiredKeys = options && options.requiredKeys ? options.requiredKeys : [];
  return uniqueValues(baseRequiredKeys.concat(extraRequiredKeys));
}

function throwSchemaValidationError(message, moduleName, sheetName) {
  const contextPrefix = buildSchemaContextLabel(moduleName, sheetName);
  const error = new Error(contextPrefix + message);
  error.name = "SchemaValidationError";
  throw error;
}

function buildSchemaContextLabel(moduleName, sheetName) {
  const parts = [];
  if (moduleName) {
    parts.push(moduleName);
  }
  if (sheetName) {
    parts.push("sheet " + sheetName);
  }
  return parts.length > 0 ? "[" + parts.join(" | ") + "] " : "";
}

function isSchemaValidationError(error) {
  return !!(error && error.name === "SchemaValidationError");
}

function getRowValue(row, key) {
  return row && Object.prototype.hasOwnProperty.call(row, key) ? row[key] : "";
}

function getOptionalTrimmedValue(row, key) {
  const value = getRowValue(row, key);
  return value === null || value === undefined ? "" : String(value).trim();
}

function getEffectiveDataStatus(row) {
  const normalizedStatus = normalizeComparableValue(getRowValue(row, "status"));
  return normalizedStatus || "Submitted";
}

function isSubmittedStatus(status) {
  return normalizeComparableValue(status).toLowerCase() === "submitted";
}

function getLockedSubmittedEntryMap(dataContext, tsmId, type, businessDate) {
  const lockedEntries = {};

  for (let i = 0; i < dataContext.rows.length; i++) {
    const row = dataContext.rows[i];
    if (String(getRowValue(row, "tsmId")) !== String(tsmId)) {
      continue;
    }

    if (String(getRowValue(row, "type")) !== String(type)) {
      continue;
    }

    if (formatSheetDate(getRowValue(row, "businessDate")) !== businessDate) {
      continue;
    }

    if (!isSubmittedStatus(getEffectiveDataStatus(row))) {
      continue;
    }

    const dealerName = getRowValue(row, "dealerName");
    if (dealerName) {
      lockedEntries[dealerName] = true;
    }
  }

  return lockedEntries;
}

function normalizeComparableValue(value) {
  return value === null || value === undefined ? "" : String(value).trim();
}

function toNumber(value) {
  return Number(value) || 0;
}

function toTimestamp(value) {
  if (!value) {
    return 0;
  }

  const date = new Date(value);
  return isNaN(date.getTime()) ? 0 : date.getTime();
}

function formatSheetDate(value) {
  if (!value) {
    return "";
  }

  const date = value instanceof Date ? value : new Date(value);
  if (isNaN(date.getTime())) {
    return "";
  }

  return Utilities.formatDate(date, TIMEZONE, "yyyy-MM-dd");
}

function normalizeHeaderName(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function uniqueValues(values) {
  return Array.from(new Set(values.filter(function(value) {
    return value !== "";
  })));
}
