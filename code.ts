// Figma Review Template Plugin

async function runPlugin() {
  // 1. Load Fonts
  await Promise.all([
    figma.loadFontAsync({ family: "Noto Sans", style: "SemiBold" }),
    figma.loadFontAsync({ family: "Noto Sans", style: "Bold" }),
    figma.loadFontAsync({ family: "Noto Sans", style: "Light" }),
    figma.loadFontAsync({ family: "Noto Sans", style: "Regular" }),
    figma.loadFontAsync({ family: "Noto Sans Mono", style: "ExtraBold" }),
  ]);

  // Main Container
  const mainFrame = figma.createFrame();
  mainFrame.name = "Review Template";
  mainFrame.resize(3800, 1500); // Fixed width 3800px
  mainFrame.layoutMode = "VERTICAL";
  mainFrame.primaryAxisSizingMode = "AUTO"; // Hug height
  mainFrame.counterAxisSizingMode = "FIXED"; // Fixed width
  mainFrame.itemSpacing = 102;
  mainFrame.paddingLeft = 0;
  mainFrame.paddingRight = 0;
  mainFrame.paddingTop = 0;
  mainFrame.paddingBottom = 0;
  mainFrame.fills = [];
  mainFrame.clipsContent = false; // Overflow visible

  // Position in viewport center
  const center = figma.viewport.center;
  mainFrame.x = center.x - 3800 / 2;
  mainFrame.y = center.y - 750; // Initial approximate center based on 1500 height

  // --- Date Tag ---
  const dateTag = figma.createFrame();
  dateTag.name = "Date";
  dateTag.layoutMode = "VERTICAL";
  dateTag.primaryAxisSizingMode = "AUTO"; // Hug height
  dateTag.layoutAlign = "INHERIT";
  (dateTag as any).layoutSizingHorizontal = "HUG";
  dateTag.itemSpacing = 8;
  dateTag.paddingLeft = 88;
  dateTag.paddingRight = 88;
  dateTag.paddingTop = 44;
  dateTag.paddingBottom = 44;
  dateTag.cornerRadius = 60;
  dateTag.fills = [{ type: 'SOLID', color: { r: 0.27, g: 0.537, b: 1 } }]; // Blue #4589ff

  const reviewText = figma.createText();
  reviewText.fontName = { family: "Noto Sans", style: "SemiBold" };
  reviewText.fontSize = 64;
  reviewText.characters = "Review";
  reviewText.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
  dateTag.appendChild(reviewText);

  const dateValue = figma.createText();
  dateValue.fontName = { family: "Noto Sans Mono", style: "ExtraBold" };
  dateValue.fontSize = 120;
  const today = new Date();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = months[today.getMonth()];
  const day = today.getDate();
  const year = today.getFullYear();
  dateValue.characters = `${month} ${day}, ${year}`;
  dateValue.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
  dateTag.appendChild(dateValue);

  mainFrame.appendChild(dateTag);

  // --- Timeline Section ---
  const timelineSection = figma.createFrame();
  timelineSection.name = "Timeline row";
  timelineSection.layoutMode = "HORIZONTAL";
  timelineSection.layoutAlign = "STRETCH"; // Fill parent width
  timelineSection.primaryAxisSizingMode = "FIXED";
  timelineSection.counterAxisSizingMode = "AUTO"; // Hug height
  timelineSection.counterAxisAlignItems = "CENTER";
  timelineSection.itemSpacing = -8;
  timelineSection.fills = [];
  timelineSection.clipsContent = false; // Overflow visible

  const createTimelineColumn = (text: string, width: number | "FILL") => {
    const col = figma.createFrame();
    col.name = text;
    col.layoutMode = "VERTICAL";
    col.primaryAxisSizingMode = "AUTO"; // Hug height
    col.itemSpacing = 16;
    if (width === "FILL") {
      col.layoutGrow = 1;
    } else {
      col.resize(width, col.height);
    }
    col.fills = [];
    col.clipsContent = false; // Overflow visible

    // Header
    const header = figma.createFrame();
    header.name = "Header";
    header.layoutMode = "HORIZONTAL";
    header.layoutAlign = "STRETCH";
    header.fills = [];
    const t = figma.createText();
    t.fontName = { family: "Noto Sans", style: "Bold" };
    t.fontSize = 64;
    t.characters = text;
    t.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
    header.appendChild(t);
    col.appendChild(header);

    // Progress
    const progress = figma.createFrame();
    progress.name = "Timeline"; // As per node 107:484
    progress.layoutMode = "HORIZONTAL";
    progress.layoutAlign = "STRETCH";
    progress.primaryAxisSizingMode = "FIXED";
    progress.counterAxisSizingMode = "AUTO"; // Hug height
    progress.counterAxisAlignItems = "CENTER";
    progress.paddingRight = 8;
    progress.fills = [];
    progress.clipsContent = false; // Overflow visible

    const poly = figma.createPolygon();
    poly.name = "Diamond";
    poly.pointCount = 4;
    poly.cornerRadius = 16;
    poly.resize(72, 105);
    poly.fills = [{ type: 'SOLID', color: { r: 161 / 255, g: 110 / 255, b: 255 / 255 } }]; // Purple
    poly.strokes = [{ type: 'SOLID', color: { r: 101 / 255, g: 101 / 255, b: 101 / 255 } }];
    poly.strokeWeight = 12;
    poly.strokeAlign = "CENTER";
    progress.appendChild(poly);

    const line = figma.createRectangle();
    line.name = "Line";
    line.layoutGrow = 1;
    line.resize(line.width, 16);
    line.fills = [{ type: 'SOLID', color: { r: 0.37, g: 0.37, b: 0.37 } }]; // Gray #5f5f5f
    progress.appendChild(line);

    col.appendChild(progress);
    return col;
  };

  timelineSection.appendChild(createTimelineColumn("Context setting", 1090));
  timelineSection.appendChild(createTimelineColumn("Design walkthrough", "FILL"));
  timelineSection.appendChild(createTimelineColumn("Review summary", 1000));

  mainFrame.appendChild(timelineSection);

  // --- Details/Summary Section ---
  const contentSection = figma.createFrame();
  contentSection.name = "Content";
  contentSection.layoutMode = "HORIZONTAL";
  contentSection.layoutAlign = "STRETCH"; // Fill parent width
  contentSection.primaryAxisSizingMode = "FIXED";
  contentSection.counterAxisSizingMode = "AUTO"; // Hug height
  contentSection.primaryAxisAlignItems = "SPACE_BETWEEN";
  contentSection.fills = [];

  const createSection = (name: string, width: number, children: FrameNode[]) => {
    const section = figma.createFrame();
    section.name = name;
    section.resize(width, section.height);
    section.layoutMode = "VERTICAL";
    section.primaryAxisSizingMode = "AUTO"; // Hug height
    section.fills = [{ type: 'SOLID', color: { r: 0.086, g: 0.086, b: 0.086 } }]; // #161616
    section.paddingLeft = 64;
    section.paddingRight = 64;
    section.paddingTop = 64;
    section.paddingBottom = 64;
    section.itemSpacing = 48;
    children.forEach(child => section.appendChild(child));
    return section;
  };

  const createInputGroup = (title: string, placeholder: string, width: number | "FILL" = 317) => {
    const group = figma.createFrame();
    group.layoutMode = "VERTICAL";
    group.primaryAxisSizingMode = "AUTO"; // Hug height
    group.itemSpacing = 16;
    if (width === "FILL") {
      group.layoutAlign = "STRETCH";
    } else {
      group.resize(width, group.height);
    }
    group.fills = [];

    const tLabel = figma.createText();
    tLabel.fontName = { family: "Noto Sans", style: "Light" };
    tLabel.fontSize = 20;
    tLabel.characters = title;
    tLabel.fills = [{ type: 'SOLID', color: { r: 0.776, g: 0.776, b: 0.776 } }];
    tLabel.layoutAlign = "STRETCH";
    group.appendChild(tLabel);

    const tInput = figma.createText();
    tInput.fontName = { family: "Noto Sans", style: "Regular" };
    tInput.fontSize = 16;
    tInput.characters = placeholder;
    tInput.fills = [{ type: 'SOLID', color: { r: 0.435, g: 0.435, b: 0.435 } }];
    tInput.layoutAlign = "STRETCH";
    group.appendChild(tInput);

    return group;
  };

  const detailsChildren = [
    createInputGroup("What changed from last feedback?", "Write your points...", "FILL"),
    createInputGroup("Goals of this review", "What do you want feedback on and what not to be considered...", "FILL"),
    createInputGroup("Open questions", "Write your points...", "FILL"),
    createInputGroup("Constraints & assumptions", "Write your points...", "FILL"),
    createInputGroup("Reviewers present", "Write the names...", "FILL"),
  ];
  contentSection.appendChild(createSection("Review details", 1000, detailsChildren));

  const summaryChildren = [
    createInputGroup("Feedback points", "Write your points...", "FILL"),
    createInputGroup("Decisions made", "Wait for decisions...", "FILL"),
    createInputGroup("Next steps", "Write your points...", "FILL"),
  ];
  contentSection.appendChild(createSection("Review summary", 1000, summaryChildren));

  mainFrame.appendChild(contentSection);

  figma.currentPage.appendChild(mainFrame);
  figma.viewport.scrollAndZoomIntoView([mainFrame]);
  figma.closePlugin();
}

runPlugin();
