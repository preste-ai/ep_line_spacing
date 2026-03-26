"use strict";

//Row spacing height
const spacings = ["auto", "1.7", "2.2", "2.7", "3.2", "3.7"];

const range = (start, end) =>
  Array.from(Array(Math.abs(end - start) + 1), (_, i) => start + i);

// Bind the event handler to the toolbar buttons
exports.postAceInit = (hookName, context) => {
  const lineSelection = $("#line-spacing, select.line-spacing-selection");

  lineSelection.on("change", function () {
    const value = $(this).val();
    const level = spacings.indexOf(value);

    if (level === -1) return;
    context.ace.callWithAce(
      (ace) => {
        ace.ace_lineSpacing(level);
      },
      "insertSpacingHeight",
      true
    );
  });
};

//function extension
exports.aceInitialized = (hookName, context) => {
  context.editorInfo.ace_lineSpacing = (level) => {
    const rep = context.rep;
    const documentAttributeManager = context.documentAttributeManager;

    if (
      !(rep.selStart && rep.selEnd) ||
      level < 0 ||
      level >= spacings.length
    ) {
      return;
    }

    const firstLine = rep.selStart[0];
    const lastLine = Math.max(
      firstLine,
      rep.selEnd[0] - (rep.selEnd[1] === 0 ? 1 : 0)
    );

    range(firstLine, lastLine).forEach((i) => {
      const current = documentAttributeManager.getAttributeOnLine(
        i,
        "lineHeight"
      );

      if (current === spacings[level]) {
        documentAttributeManager.setAttributeOnLine(i, "");
      }
      documentAttributeManager.setAttributeOnLine(
        i,
        "lineHeight",
        spacings[level]
      );
    });
  };
};

//return html tag
exports.aceDomLineProcessLineAttributes = (name, context) => {
  const cls = context.cls;
  const lineSpacingType = /(?:^| )lineHeight:([A-Za-z.0-9]*)/.exec(cls);

  if (!lineSpacingType || !lineSpacingType[1]) return;

  const tag = lineSpacingType[1];

  if (!spacings.includes(tag)) return;
  const styles = `width:100%;margin:0 auto;list-style-position:inside;display:block;line-height:${tag}`;
  const modifier = {
    preHtml: `<div class="lineHeight-block" style="${styles}">`,
    postHtml: `</div>`,
    processedMarker: true,
  };
  return [modifier];
};

//lineHeight class
exports.aceAttribsToClasses = (hookName, context) => {
  if (context.key === "lineHeight") {
    return [`lineHeight:${context.value}`];
  }
};
