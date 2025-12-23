// ================================
// PURPOSE SELECTION LOGIC
// ================================
function handlePurposeChange() {
  const purpose = document.getElementById("resumePurpose").value;
  const jobSection = document.getElementById("jobCategorySection");

  if (purpose === "job") {
    jobSection.style.display = "block";
  } else {
    jobSection.style.display = "none";
    localStorage.removeItem("jobCategory");
  }
}

// ================================
// SAVE USER INPUT (TEXT OR FILE)
// ================================
function savePurposeAndJob() {
  const purpose = document.getElementById("resumePurpose").value;
  const jobCategory = document.getElementById("jobCategory").value;
  const resumeTextArea = document.getElementById("resumeText").value.trim();
  const resumeFile = document.getElementById("resumeFile").files[0];
  const output = document.getElementById("output");

  if (purpose === "") {
    output.innerText = "Please select the resume purpose.";
    output.style.color = "red";
    return;
  }

  if (purpose === "job" && jobCategory === "") {
    output.innerText = "Please select a job category.";
    output.style.color = "red";
    return;
  }

  const finalizeSave = (text) => {
    if (text === "") {
      output.innerText = "Please provide resume text or upload a file.";
      output.style.color = "red";
      return;
    }

    localStorage.setItem("resumePurpose", purpose);
    localStorage.setItem("resumeText", text);

    if (purpose === "job") {
      localStorage.setItem("jobCategory", jobCategory);
    }

    output.style.color = "green";
    output.innerText = "Information saved successfully.";
  };

  if (resumeFile) {
    const reader = new FileReader();
    reader.onload = e => finalizeSave(e.target.result);
    reader.readAsText(resumeFile);
  } else {
    finalizeSave(resumeTextArea);
  }
}
// Auto-save text if user forgot to click save
const textAreaValue = document.getElementById("resumeText").value.trim();
if (textAreaValue) {
  localStorage.setItem("resumeText", textAreaValue);
}

// ================================
// MAIN ANALYSIS FUNCTION
// ================================
function analyzeResume() {

  const resumeText = localStorage.getItem("resumeText");
  const purpose = localStorage.getItem("resumePurpose");
  const jobCategory = localStorage.getItem("jobCategory");
  const resultDiv = document.getElementById("analysisResult");

  if (!resumeText) {
    resultDiv.innerHTML = "<p style='color:red;'>No resume data found.</p>";
    return;
  }

  let totalScore = 0;
  let structureScore = 0;
  let lengthScore = 0;
  let impactScore = 0;
  let purposeScore = 0;
  let feedback = [];

  const text = resumeText.toLowerCase();
  const wordCount = text.split(/\s+/).length;

  // ================================
  // STRUCTURE CHECK
  // ================================
  if (text.includes("education")) {
    structureScore += 5; totalScore += 5;
  } else feedback.push("Missing Education section.");

  if (text.includes("skills")) {
    structureScore += 5; totalScore += 5;
  } else feedback.push("Missing Skills section.");

  if (text.includes("project") || text.includes("experience")) {
    structureScore += 5; totalScore += 5;
  } else feedback.push("No Projects or Experience section found.");

  if (text.includes("@") || text.includes("phone")) {
    structureScore += 5; totalScore += 5;
  } else feedback.push("Contact information not clearly found.");

  // ================================
  // LENGTH CHECK
  // ================================
  if (wordCount >= 200 && wordCount <= 700) {
    lengthScore += 20; totalScore += 20;
  } else if (wordCount < 200) {
    lengthScore += 10; totalScore += 10;
    feedback.push("Resume is too short. Add more detail.");
  } else {
    feedback.push("Resume is too long. Try to be concise.");
  }

  // ================================
  // IMPACT & LANGUAGE
  // ================================
  const actionVerbs = [
    "built","developed","designed","implemented","created",
    "led","managed","improved","optimized","analyzed"
  ];

  let actionVerbCount = 0;
  actionVerbs.forEach(v => {
    if (text.includes(v)) actionVerbCount++;
  });

  if (actionVerbCount >= 3) {
    impactScore += 10; totalScore += 10;
  } else {
    feedback.push("Use more strong action verbs (built, developed, improved).");
  }

  if (/\d+/.test(text)) {
    impactScore += 10; totalScore += 10;
  } else {
    feedback.push("Add numbers to show impact (%, users, results).");
  }

  // ================================
  // PURPOSE-BASED RULES
  // ================================
  if (purpose === "job") {

    if (!text.includes("project") && !text.includes("experience")) {
      purposeScore -= 20; totalScore -= 20;
      feedback.push("Job resumes must include projects or experience.");
    }

    if (jobCategory === "software") {
      if (!text.match(/javascript|python|react|html|css/)) {
        feedback.push("Software roles need clear technical skills.");
      }
      if (!text.includes("github")) {
        feedback.push("Add GitHub or portfolio link.");
      }
    }

    if (jobCategory === "business") {
      if (!text.match(/lead|manage|strategy|growth/)) {
        feedback.push("Business roles value leadership language.");
      }
    }
  }

  if (purpose === "university" || purpose === "scholarship") {
    if (!text.includes("education")) {
      purposeScore -= 20; totalScore -= 20;
      feedback.push("Academic applications must highlight education.");
    }
  }

  // ================================
  // FINAL SCORE CLAMP
  // ================================
  if (totalScore < 0) totalScore = 0;
  if (totalScore > 100) totalScore = 100;

  // ================================
  // DISPLAY RESULT
    let html = `<h3>Resume Analysis Result</h3>`;
  html += `<p><strong>Total Score:</strong> ${totalScore} / 100</p>`;

  html += `<h4>Score Breakdown</h4>
  <ul>
    <li>Structure: ${structureScore}</li>
    <li>Length & Clarity: ${lengthScore}</li>
    <li>Impact & Language: ${impactScore}</li>
    <li>Purpose Alignment: ${purposeScore}</li>
  </ul>`;

  html += `<p><strong>Word Count:</strong> ${wordCount}</p>`;

  if (feedback.length) {
    html += `<h4>Feedback</h4><ul>`;
    feedback.forEach(f => html += `<li>${f}</li>`);
    html += `</ul>`;
  }

  html += `<h4>How to Improve</h4>`;
  if (totalScore < 40) html += `<p>Major improvement needed.</p>`;
  else if (totalScore < 70) html += `<p>Good, but can be stronger.</p>`;
  else html += `<p style="color:green;">Strong resume!</p>`;
  
  resultDiv.innerHTML = html;
}