/**
 * Lightweight, safe Markdown + Video Embed renderer for Projects & Blog posts.
 * Supports: headings (h2-h4), bold, italic, inline code, links, images,
 * blockquotes, unordered/ordered lists, and YouTube / Vimeo / MP4 embeds.
 */
(function (global) {
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeUrl(url) {
    const trimmed = String(url || "").trim();
    if (!trimmed) return "";
    if (/^(https?:\/\/|mailto:|tel:|\/|assets\/|\.\.?\/)/i.test(trimmed)) {
      return trimmed;
    }
    return "";
  }

  function parseVideoEmbed(url) {
    const clean = sanitizeUrl(url);
    if (!clean) return "";

    // YouTube (watch, youtu.be, shorts, embed)
    const ytMatch = clean.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
    );
    if (ytMatch) {
      const id = ytMatch[1];
      return (
        '<div class="video-embed">' +
        '<iframe src="https://www.youtube.com/embed/' + id + '?rel=0" ' +
        'title="YouTube video player" loading="lazy" ' +
        'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>' +
        "</div>"
      );
    }

    // Vimeo
    const vimeoMatch = clean.match(/vimeo\.com\/(\d+)/i);
    if (vimeoMatch) {
      return (
        '<div class="video-embed">' +
        '<iframe src="https://player.vimeo.com/video/' + vimeoMatch[1] + '" ' +
        'title="Vimeo video player" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>' +
        "</div>"
      );
    }

    // Direct video file (.mp4, .webm, .ogg)
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(clean)) {
      return (
        '<div class="video-embed">' +
        '<video controls preload="metadata" src="' + escapeHtml(clean) + '"></video>' +
        "</div>"
      );
    }

    return "";
  }

  function parseImageTarget(rawTarget) {
    let target = String(rawTarget || "")
      .trim()
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">");
    let title = "";

    const titleMatch = target.match(/^(.*?)\s+(?:"([^"]*)"|'([^']*)')\s*$/);
    if (titleMatch) {
      target = titleMatch[1].trim();
      title = (titleMatch[2] !== undefined ? titleMatch[2] : titleMatch[3]) || "";
    }

    if (target.startsWith("<") && target.endsWith(">")) {
      target = target.slice(1, -1).trim();
    }

    // Normalize leading slash on assets/ so relative & root paths both work
    target = target.replace(/^\/+(assets\/)/i, "$1");

    return { src: target, title: title };
  }

  function renderInline(text) {
    let html = escapeHtml(text);

    // Inline code
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

    // Images: ![alt](src "optional title")
    html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, function (_, alt, rawTarget) {
      const parsed = parseImageTarget(rawTarget);
      const safe = sanitizeUrl(parsed.src);
      if (!safe) return "";
      const titleAttr = parsed.title ? ' title="' + escapeHtml(parsed.title) + '"' : "";
      return '<img src="' + escapeHtml(safe) + '" alt="' + escapeHtml(alt) + '"' + titleAttr + ' loading="lazy" />';
    });

    // Links: [label](url)
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_, label, href) {
      const safe = sanitizeUrl(href);
      if (!safe) return label;
      const isExt = /^https?:\/\//i.test(safe);
      return (
        '<a href="' +
        escapeHtml(safe) +
        '"' +
        (isExt ? ' target="_blank" rel="noopener noreferrer"' : "") +
        ">" +
        label +
        "</a>"
      );
    });

    // Bold then italic
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");

    return html;
  }

  function renderMarkdown(md) {
    if (!md) return "";
    const lines = String(md).replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let inUl = false;
    let inOl = false;

    function closeLists() {
      if (inUl) {
        out.push("</ul>");
        inUl = false;
      }
      if (inOl) {
        out.push("</ol>");
        inOl = false;
      }
    }

    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i];
      const line = raw.trim();

      if (!line) {
        closeLists();
        continue;
      }

      // Standalone video URL on its own line
      if (/^https?:\/\/(www\.)?(youtube\.com|youtu\.be|vimeo\.com)\S+$/i.test(line)) {
        closeLists();
        const embed = parseVideoEmbed(line);
        if (embed) {
          out.push(embed);
          continue;
        }
      }

      // Headings
      const hMatch = line.match(/^(#{2,4})\s+(.+)$/);
      if (hMatch) {
        closeLists();
        const level = hMatch[1].length;
        out.push("<h" + level + ">" + renderInline(hMatch[2]) + "</h" + level + ">");
        continue;
      }

      // Blockquote
      if (line.startsWith(">")) {
        closeLists();
        out.push("<blockquote>" + renderInline(line.replace(/^>\s?/, "")) + "</blockquote>");
        continue;
      }

      // Unordered list
      if (/^[-*+]\s+/.test(line)) {
        if (inOl) {
          out.push("</ol>");
          inOl = false;
        }
        if (!inUl) {
          out.push("<ul>");
          inUl = true;
        }
        out.push("<li>" + renderInline(line.replace(/^[-*+]\s+/, "")) + "</li>");
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(line)) {
        if (inUl) {
          out.push("</ul>");
          inUl = false;
        }
        if (!inOl) {
          out.push("<ol>");
          inOl = true;
        }
        out.push("<li>" + renderInline(line.replace(/^\d+\.\s+/, "")) + "</li>");
        continue;
      }

      // Standalone image line
      const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (imgMatch) {
        closeLists();
        const parsed = parseImageTarget(imgMatch[2]);
        const safe = sanitizeUrl(parsed.src);
        if (safe) {
          const caption = parsed.title || imgMatch[1];
          const titleAttr = parsed.title ? ' title="' + escapeHtml(parsed.title) + '"' : "";
          out.push(
            '<figure style="margin:20px 0;text-align:center;">' +
              '<img src="' + escapeHtml(safe) + '" alt="' + escapeHtml(imgMatch[1]) + '"' + titleAttr + ' loading="lazy" />' +
              (caption
                ? '<figcaption style="font-size:0.84rem;color:var(--text-muted);margin-top:8px;">' +
                  escapeHtml(caption) +
                  "</figcaption>"
                : "") +
            "</figure>"
          );
        }
        continue;
      }

      closeLists();
      out.push("<p>" + renderInline(line) + "</p>");
    }

    closeLists();
    return out.join("\n");
  }

  global.HaniMarkdown = {
    escapeHtml: escapeHtml,
    sanitizeUrl: sanitizeUrl,
    parseVideoEmbed: parseVideoEmbed,
    render: renderMarkdown
  };
})(window);
