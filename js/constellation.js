/* Interactive AI Constellation, YouTube Radar, and toolkit controller. */
(() => {
  "use strict";

  const root = document.querySelector("#ai-constellation");
  const knowledge = window.ORBIT_KNOWLEDGE;
  if (!root || !knowledge) return;

  const { GROUPS, GROUP_ORDER, NODES, CURATED_EDGES, TOOLKIT_GROUPS } = knowledge;
  const SVG_NS = "http://www.w3.org/2000/svg";
  const byId = new Map(NODES.map(node => [node.id, node]));
  const adjacency = new Map(NODES.map(node => [node.id, new Set()]));
  const edges = [];
  const edgeKeys = new Set();

  const addEdge = (a, b) => {
    if (!byId.has(a) || !byId.has(b) || a === b) return;
    const key = [a, b].sort().join("|");
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push([a, b]);
    adjacency.get(a).add(b);
    adjacency.get(b).add(a);
  };

  CURATED_EDGES.forEach(([a, b]) => addEdge(a, b));
  NODES.filter(node => node.group === "project").forEach(project => {
    (project.stack || []).forEach(toolId => addEdge(project.id, toolId));
  });

  const state = {
    activeId: null,
    filter: "all",
    rawQuery: "",
    query: "",
    toolkitGroup: TOOLKIT_GROUPS[0].id,
    toolkitActiveId: TOOLKIT_GROUPS[0].ids[0],
    lastRadarTrigger: null,
    lastRadarNodeId: null,
    lastProjectLauncher: null
  };

  const el = {
    filters: root.querySelector("#orbit-filters"),
    search: root.querySelector("#orbit-search"),
    status: root.querySelector("#orbit-status"),
    reset: root.querySelector("#orbit-reset"),
    mapWrap: root.querySelector("#orbit-map-wrap"),
    map: root.querySelector("#orbit-map"),
    directory: root.querySelector("#orbit-directory"),
    mapInspector: root.querySelector("#orbit-inspector"),
    radarGrid: root.querySelector("#radar-grid"),
    radarDialog: document.querySelector("#radar-dialog"),
    toolkitTabs: root.querySelector("#toolkit-tabs"),
    toolkitList: root.querySelector("#toolkit-list"),
    toolkitInspector: root.querySelector("#toolkit-inspector"),
    toolkit: root.querySelector(".orbit-toolkit"),
    projectDialog: document.querySelector("#project-detail-dialog")
  };

  const mapNodeEls = new Map();
  const mapEdgeEls = [];
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollMode = () => reducedMotion() ? "auto" : "smooth";

  function normalizeSearch(value) {
    return value.toLowerCase().replace(/\s+/g, " ").trim();
  }

  function matchingIds() {
    const query = state.query;
    return new Set(NODES.filter(node => {
      if (state.filter !== "all" && node.group !== state.filter) return false;
      if (!query) return true;
      const haystack = normalizeSearch([
        node.label, node.handle, node.meta, node.desc, node.why,
        node.takeaway, GROUPS[node.group].label, GROUPS[node.group].heading
      ].filter(Boolean).join(" "));
      return query.split(" ").every(term => haystack.includes(term));
    }).map(node => node.id));
  }

  function isDirectoryMode() {
    return el.mapWrap && getComputedStyle(el.mapWrap).display === "none";
  }

  function toolkitNodeFor(node) {
    if (!node) return null;
    if (node.toolkitTarget && byId.has(node.toolkitTarget)) return byId.get(node.toolkitTarget);
    if (node.toolkitGroup) return node;
    return null;
  }

  function makeSvg(tag, attributes = {}, text) {
    const element = document.createElementNS(SVG_NS, tag);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
    if (text !== undefined) element.textContent = text;
    return element;
  }

  const positions = {
    feed: [[85, 58], [255, 58], [425, 58], [595, 58], [765, 58], [935, 58]],
    operator: [[170, 178], [400, 178], [625, 178], [870, 178]],
    thesis: [[160, 302], [385, 302], [620, 302], [860, 302]],
    tool: [[80, 428], [185, 428], [290, 428], [395, 428], [500, 428], [605, 428], [710, 428], [815, 428], [930, 428]],
    project: [
      [90, 568], [256, 568], [422, 568], [588, 568], [754, 568], [920, 568],
      [90, 652], [256, 652], [422, 652], [588, 652], [754, 652], [920, 652]
    ]
  };

  const shortLabels = {
    "hyprland-cava": "Hyprland Cava",
    "iphone-showcase": "iPhone",
    "android17": "Android 17",
    "ai-tools": "Useful AI",
    "linux-craft": "Linux Craft",
    "open-source": "Open Source"
  };

  const laneBands = [
    { group: "feed", top: 4, bottom: 112, label: "FEED / YOUTUBE RADAR" },
    { group: "operator", top: 118, bottom: 236, label: "OPERATORS / PEOPLE I WATCH" },
    { group: "thesis", top: 242, bottom: 360, label: "THESIS / BUILD IDEAS" },
    { group: "tool", top: 366, bottom: 496, label: "TOOLKIT / TOOLS IN MY ORBIT" },
    { group: "project", top: 502, bottom: 700, label: "BUILDS / SHIPPED PROJECTS" }
  ];

  const nodePositions = new Map();
  GROUP_ORDER.forEach(group => {
    const rows = positions[group] || [];
    NODES.filter(node => node.group === group).forEach((node, index) => {
      nodePositions.set(node.id, rows[index] || null);
    });
  });

  function buildMap() {
    if (!el.map) return;
    el.map.replaceChildren();
    const defs = makeSvg("defs");
    el.map.appendChild(defs);

    laneBands.forEach((band, index) => {
      const bandGroup = makeSvg("g", { class: "orbit-lane", "aria-hidden": "true" });
      bandGroup.appendChild(makeSvg("rect", {
        class: "orbit-lane-bg",
        x: 6,
        y: band.top,
        width: 1008,
        height: band.bottom - band.top,
        rx: 18
      }));
      bandGroup.appendChild(makeSvg("text", {
        class: "orbit-lane-title",
        x: 18,
        y: band.top + 19
      }, band.label));
      bandGroup.appendChild(makeSvg("line", {
        class: "orbit-lane-rule",
        x1: 18,
        x2: 1002,
        y1: band.top + 28,
        y2: band.top + 28
      }));
      el.map.appendChild(bandGroup);
      bandGroup.dataset.order = index;
    });

    const edgeLayer = makeSvg("g", { class: "orbit-edges", "aria-hidden": "true" });
    edges.forEach(([a, b]) => {
      const nodeA = byId.get(a);
      const nodeB = byId.get(b);
      const positionA = positionFor(nodeA);
      const positionB = positionFor(nodeB);
      if (!positionA || !positionB) return;
      const line = makeSvg("line", {
        class: "orbit-edge",
        x1: positionA[0],
        y1: positionA[1],
        x2: positionB[0],
        y2: positionB[1]
      });
      line.dataset.a = a;
      line.dataset.b = b;
      edgeLayer.appendChild(line);
      mapEdgeEls.push({ a, b, line });
    });
    el.map.appendChild(edgeLayer);

    const nodeLayer = makeSvg("g", { class: "orbit-nodes" });
    el.map.appendChild(nodeLayer);

    GROUP_ORDER.forEach(group => {
      NODES.filter(node => node.group === group).forEach(node => {
        const position = positionFor(node);
        if (!position) return;
        const [cx, cy] = position;
        const groupNode = makeSvg("g", {
          class: `orbit-node orbit-node--${group}`,
          "data-orbit-node": node.id,
          role: "button",
          tabindex: "0",
          "aria-label": `${node.label}, ${GROUPS[group].label}. ${node.meta || node.desc || ""}`,
          "aria-pressed": "false"
        });
        groupNode.appendChild(makeSvg("title", {}, `${node.label} — ${node.meta || node.desc || ""}`));
        groupNode.appendChild(makeSvg("circle", {
          class: "orbit-node-halo",
          cx,
          cy,
          r: group === "feed" || group === "project" ? 21 : 18
        }));

        if (node.avatar) {
          const clipId = `orbit-clip-${node.id}`;
          const clipPath = makeSvg("clipPath", { id: clipId });
          clipPath.appendChild(makeSvg("circle", { cx, cy, r: 16 }));
          defs.appendChild(clipPath);
          groupNode.appendChild(makeSvg("image", {
            class: "orbit-node-avatar",
            href: node.avatar,
            x: cx - 16,
            y: cy - 16,
            width: 32,
            height: 32,
            preserveAspectRatio: "xMidYMid slice",
            "clip-path": `url(#${clipId})`
          }));
          groupNode.appendChild(makeSvg("circle", {
            class: "orbit-node-ring",
            cx,
            cy,
            r: 16
          }));
        } else if (group === "project" && node.logoSrc) {
          const clipId = `orbit-logo-clip-${node.id}`;
          const clipPath = makeSvg("clipPath", { id: clipId });
          clipPath.appendChild(makeSvg("rect", {
            x: cx - 15,
            y: cy - 15,
            width: 30,
            height: 30,
            rx: 9
          }));
          defs.appendChild(clipPath);
          groupNode.appendChild(makeSvg("rect", {
            class: "orbit-node-logo-bg",
            x: cx - 15,
            y: cy - 15,
            width: 30,
            height: 30,
            rx: 9
          }));
          groupNode.appendChild(makeSvg("image", {
            class: "orbit-node-logo",
            href: node.logoSrc,
            x: cx - 12,
            y: cy - 12,
            width: 24,
            height: 24,
            preserveAspectRatio: "xMidYMid meet",
            "clip-path": `url(#${clipId})`
          }));
          groupNode.appendChild(makeSvg("rect", {
            class: "orbit-node-logo-frame",
            x: cx - 15,
            y: cy - 15,
            width: 30,
            height: 30,
            rx: 9
          }));
        } else if (group === "project") {
          groupNode.appendChild(makeSvg("rect", {
            class: "orbit-node-core",
            x: cx - 14,
            y: cy - 14,
            width: 28,
            height: 28,
            rx: 9
          }));
          groupNode.appendChild(makeSvg("circle", {
            class: "orbit-node-pip",
            cx,
            cy,
            r: 4.5
          }));
        } else {
          groupNode.appendChild(makeSvg("circle", {
            class: "orbit-node-core",
            cx,
            cy,
            r: group === "tool" ? 13 : 15
          }));
          groupNode.appendChild(makeSvg("circle", {
            class: "orbit-node-pip",
            cx,
            cy,
            r: group === "tool" ? 4 : 5
          }));
        }

        groupNode.appendChild(makeSvg("text", {
          class: "orbit-node-label",
          x: cx,
          y: cy + 35,
          "text-anchor": "middle"
        }, shortLabels[node.id] || node.label));

        groupNode.addEventListener("click", () => selectNode(node.id));
        groupNode.addEventListener("keydown", event => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          selectNode(node.id);
        });
        nodeLayer.appendChild(groupNode);
        mapNodeEls.set(node.id, groupNode);
      });
    });
  }

  function positionFor(node) {
    return node ? nodePositions.get(node.id) || null : null;
  }

  function updateFilterUI() {
    el.filters?.querySelectorAll("[data-orbit-filter]").forEach(button => {
      const active = button.dataset.orbitFilter === state.filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
      const counter = button.querySelector("span");
      if (counter) counter.textContent = button.dataset.orbitFilter === "all"
        ? String(NODES.length)
        : String(NODES.filter(node => node.group === button.dataset.orbitFilter).length);
    });
  }

  function renderDirectory() {
    if (!el.directory) return;
    const matches = matchingIds();
    el.directory.replaceChildren();
    if (!matches.size) {
      const empty = document.createElement("p");
      empty.className = "orbit-empty";
      empty.textContent = `No nodes match “${state.rawQuery}”. Try a channel, tool, or project.`;
      el.directory.appendChild(empty);
      return;
    }

    GROUP_ORDER.forEach(group => {
      const nodes = NODES.filter(node => node.group === group && matches.has(node.id));
      if (!nodes.length) return;
      const section = document.createElement("section");
      section.className = "orbit-dir-group";
      const heading = document.createElement("p");
      heading.className = "orbit-dir-heading";
      heading.textContent = GROUPS[group].heading;
      section.appendChild(heading);

      const list = document.createElement("div");
      list.className = "orbit-dir-list";
      nodes.forEach(node => {
        const button = document.createElement("button");
        button.className = "orbit-dir-item";
        button.type = "button";
        button.dataset.orbitTarget = node.id;
        button.setAttribute("aria-pressed", "false");
        const icon = document.createElement("span");
        icon.setAttribute("aria-hidden", "true");
        if (node.group === "project" && node.logoSrc) {
          icon.className = "orbit-dir-logo";
          const image = document.createElement("img");
          image.src = node.logoSrc;
          image.alt = "";
          image.loading = "lazy";
          icon.appendChild(image);
        } else {
          icon.className = `orbit-dot orbit-dot--${group}`;
        }
        const label = document.createElement("span");
        label.textContent = node.label;
        const meta = document.createElement("small");
        meta.textContent = node.meta || "";
        button.append(icon, label, meta);
        list.appendChild(button);
      });
      section.appendChild(list);
      el.directory.appendChild(section);
    });
  }

  function updateMapState() {
    const matches = matchingIds();
    const activeId = state.activeId;
    const neighborhood = activeId ? new Set([activeId, ...adjacency.get(activeId) || []]) : null;

    mapNodeEls.forEach((element, id) => {
      const focused = neighborhood ? neighborhood.has(id) : matches.has(id);
      const active = id === activeId;
      element.classList.toggle("is-dim", !focused);
      element.classList.toggle("is-active", active);
      element.classList.toggle("is-neighbor", Boolean(neighborhood && !active && focused));
      element.setAttribute("aria-pressed", String(active));
    });

    mapEdgeEls.forEach(({ a, b, line }) => {
      let active = false;
      let dim = false;
      if (neighborhood) {
        active = a === activeId || b === activeId;
        dim = !active;
      } else {
        dim = !(matches.has(a) && matches.has(b));
      }
      line.classList.toggle("is-active", active);
      line.classList.toggle("is-dim", dim);
    });

    el.directory?.querySelectorAll("[data-orbit-target]").forEach(button => {
      const id = button.dataset.orbitTarget;
      const focused = neighborhood ? neighborhood.has(id) : matches.has(id);
      button.classList.toggle("is-active", id === activeId);
      button.classList.toggle("is-dim", !focused);
      button.setAttribute("aria-pressed", String(id === activeId));
    });
  }

  function updateStatus() {
    if (!el.status) return;
    if (state.activeId) {
      const node = byId.get(state.activeId);
      el.status.textContent = `${node.label} · ${adjacency.get(state.activeId).size} connections highlighted`;
      return;
    }
    const matches = matchingIds();
    if (!matches.size) {
      el.status.textContent = `No nodes match “${state.rawQuery}”`;
    } else if (state.filter === "all" && !state.query) {
      el.status.textContent = `${NODES.length} nodes · ${edges.length} connections`;
    } else {
      el.status.textContent = `${matches.size} of ${NODES.length} nodes shown${state.rawQuery ? ` for “${state.rawQuery}”` : ""}`;
    }
  }

  function relationChips(id) {
    const related = [...adjacency.get(id) || []]
      .map(relatedId => byId.get(relatedId))
      .filter(Boolean)
      .sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group));
    if (!related.length) return "";
    const chips = related.map(node => `
      <button class="orbit-chip" data-orbit-target="${node.id}" type="button">
        <span>${node.label}</span>
        <small>${GROUPS[node.group].label}</small>
      </button>`).join("");
    return `
      <div class="orbit-connections">
        <p class="orbit-mini-label">CONNECTED SIGNALS · ${related.length}</p>
        <div class="orbit-chip-list">${chips}</div>
      </div>`;
  }

  function externalLink(node, label) {
    if (!node.url) return "";
    return `<a class="btn ghost orbit-inspector-btn" href="${node.url}" rel="noopener noreferrer" target="_blank">${label} <span aria-hidden="true">↗</span></a>`;
  }

  function renderMapInspector() {
    if (!el.mapInspector) return;
    const node = byId.get(state.activeId);
    if (!node) {
      el.mapInspector.innerHTML = `
        <p class="orbit-kicker">CONSTELLATION / LIVE GRAPH</p>
        <h3>Every signal connects.</h3>
        <p class="orbit-inspector-lead">This is not a stack of separate lists. Select a channel, operator, idea, tool, or project to see what feeds what — and follow the thread.</p>
        <dl class="orbit-legend">
          ${GROUP_ORDER.map(group => `<div><dt><span class="orbit-dot orbit-dot--${group}" aria-hidden="true"></span>${GROUPS[group].heading}</dt><dd>${NODES.filter(item => item.group === group).length}</dd></div>`).join("")}
        </dl>
        <p class="orbit-inspector-hint">Tip: filter by lane, search for a skill, or start with a project you want to inspect.</p>
      `;
      return;
    }

    let actions = "";
    const toolkitNode = toolkitNodeFor(node);
    if (node.group === "project") {
      actions = `<button class="btn primary orbit-inspector-btn" data-orbit-action="project" data-target="${node.projectId}" type="button">Open project details</button>`;
    } else if (node.group === "feed") {
      actions = `
        <button class="btn primary orbit-inspector-btn" data-orbit-action="dossier" data-target="${node.id}" type="button">Open channel dossier</button>
        ${externalLink(node, "Open YouTube channel")}`;
    } else if (toolkitNode && (node.group === "tool" || node.group === "thesis")) {
      actions = `<button class="btn primary orbit-inspector-btn" data-orbit-action="toolkit" data-target="${toolkitNode.id}" type="button">Open ${toolkitNode.label} in toolkit</button>`;
    } else if (node.group === "operator") {
      actions = externalLink(node, "Open source site");
    }

    el.mapInspector.innerHTML = `
      <p class="orbit-kicker">${GROUPS[node.group].kicker}</p>
      <div class="orbit-inspector-head">
        ${node.logoSrc
          ? `<span class="orbit-inspector-logo" aria-hidden="true"><img src="${node.logoSrc}" alt="" loading="lazy"/></span>`
          : node.avatar
            ? `<img class="orbit-inspector-avatar" src="${node.avatar}" alt="" width="52" height="52" loading="lazy"/>`
            : ""}
        <div>
          <h3>${node.label}</h3>
          <p>${node.meta || node.handle || ""}</p>
        </div>
      </div>
      <p class="orbit-inspector-desc">${node.desc || ""}</p>
      ${node.why ? `<div class="orbit-why"><span>WHY IT MATTERS</span><p>${node.why}</p></div>` : ""}
      ${node.takeaway ? `<p class="orbit-takeaway">${node.takeaway}</p>` : ""}
      ${actions ? `<div class="orbit-inspector-actions">${actions}</div>` : ""}
      ${relationChips(node.id)}
    `;
  }

  function refreshOrbitView({ rebuildDirectory = true } = {}) {
    if (rebuildDirectory) renderDirectory();
    updateMapState();
    updateStatus();
  }

  function focusNodeControl(id, { preventScroll = true } = {}) {
    if (!byId.has(id)) return;
    const target = isDirectoryMode()
      ? el.directory?.querySelector(`[data-orbit-target="${id}"]`)
      : mapNodeEls.get(id);
    target?.focus({ preventScroll });
  }

  function selectNode(id, options = {}) {
    if (!byId.has(id)) return;
    if (!matchingIds().has(id)) {
      state.filter = "all";
      state.rawQuery = "";
      state.query = "";
      if (el.search) el.search.value = "";
      updateFilterUI();
      renderDirectory();
    }
    state.activeId = id;
    updateMapState();
    updateStatus();
    renderMapInspector();
    if (options.scroll) {
      const target = isDirectoryMode() ? el.directory : el.mapWrap;
      target?.scrollIntoView({ behavior: scrollMode(), block: "center" });
    }
    if (options.focusControl) {
      requestAnimationFrame(() => focusNodeControl(id, { preventScroll: true }));
    }
  }

  function openRadarDialog(node, trigger) {
    const dialog = el.radarDialog;
    if (!node || !dialog?.showModal) return;
    const avatar = dialog.querySelector("#radar-dialog-avatar");
    const kicker = dialog.querySelector("#radar-dialog-kicker");
    const title = dialog.querySelector("#radar-dialog-title");
    const handle = dialog.querySelector("#radar-dialog-handle");
    const description = dialog.querySelector("#radar-dialog-description");
    const why = dialog.querySelector("#radar-dialog-why");
    const takeaway = dialog.querySelector("#radar-dialog-takeaway");
    const channel = dialog.querySelector("#radar-dialog-channel");
    if (avatar) {
      avatar.src = node.avatar || "";
      avatar.alt = "";
    }
    if (kicker) kicker.textContent = "FEED / YOUTUBE RADAR";
    if (title) title.textContent = node.label;
    if (handle) handle.textContent = `${node.handle || ""} · ${node.meta || ""}`;
    if (description) description.textContent = node.desc || "";
    if (why) why.textContent = node.why || "";
    if (takeaway) takeaway.textContent = node.takeaway || "";
    if (channel) {
      channel.href = node.url || "#";
      channel.textContent = node.actionLabel || "Open channel";
    }
    state.lastRadarNodeId = node.id;
    state.lastRadarTrigger = trigger || document.activeElement;
    if (!dialog.open) dialog.showModal();
    window.__setCustomCursorLayer?.(dialog);
  }

  function renderRadar() {
    if (!el.radarGrid) return;
    const feeds = NODES.filter(node => node.group === "feed");
    el.radarGrid.innerHTML = feeds.map(node => `
      <article class="radar-card">
        <div class="radar-card-head">
          <img class="radar-avatar" src="${node.avatar}" alt="" width="58" height="58" loading="lazy"/>
          <div>
            <p class="radar-handle">${node.handle}</p>
            <h4>${node.label}</h4>
          </div>
          <span class="radar-signal" aria-hidden="true"><i></i><i></i><i></i></span>
        </div>
        <p class="radar-meta">${node.meta}</p>
        <p class="radar-description">${node.desc}</p>
        <div class="radar-card-foot">
          <span>${node.takeaway || ""}</span>
          <button class="radar-open" data-radar-id="${node.id}" type="button" aria-haspopup="dialog">Open dossier <span aria-hidden="true">↗</span></button>
        </div>
      </article>
    `).join("");
  }

  function renderToolkitTabs() {
    if (!el.toolkitTabs) return;
    el.toolkitTabs.innerHTML = TOOLKIT_GROUPS.map(group => {
      const selected = group.id === state.toolkitGroup;
      return `
        <button class="toolkit-tab" id="toolkit-tab-${group.id}" role="tab" type="button"
          aria-selected="${selected}" aria-controls="toolkit-list" tabindex="${selected ? "0" : "-1"}"
          data-toolkit-group="${group.id}">
          <small>${group.kicker}</small>
          <span>${group.label}</span>
          <em>${group.ids.length}</em>
        </button>`;
    }).join("");
  }

  function renderToolkitList() {
    if (!el.toolkitList) return;
    const group = TOOLKIT_GROUPS.find(item => item.id === state.toolkitGroup) || TOOLKIT_GROUPS[0];
    el.toolkitList.setAttribute("aria-labelledby", `toolkit-tab-${group.id}`);
    el.toolkitList.innerHTML = group.ids.map(id => {
      const node = byId.get(id);
      if (!node) return "";
      const active = id === state.toolkitActiveId;
      return `
        <button class="toolkit-tool" data-toolkit-tool="${id}" type="button" aria-pressed="${active}">
          <span class="toolkit-logo" aria-hidden="true"><img src="${node.logo}" alt=""/></span>
          <span class="toolkit-tool-copy">
            <strong>${node.label}</strong>
            <small>${node.meta || node.note || ""}</small>
          </span>
          <span class="toolkit-tool-arrow" aria-hidden="true">↗</span>
        </button>`;
    }).join("");
  }

  function updateToolkitListState() {
    el.toolkitList?.querySelectorAll("[data-toolkit-tool]").forEach(button => {
      const active = button.dataset.toolkitTool === state.toolkitActiveId;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function renderToolkitInspector() {
    if (!el.toolkitInspector) return;
    const node = byId.get(state.toolkitActiveId);
    if (!node) {
      el.toolkitInspector.innerHTML = "";
      return;
    }
    const relatedIdeas = [...adjacency.get(node.id) || []]
      .map(id => byId.get(id))
      .filter(item => item?.group === "thesis");
    const relatedProjects = [...adjacency.get(node.id) || []]
      .map(id => byId.get(id))
      .filter(item => item?.group === "project");

    el.toolkitInspector.innerHTML = `
      <p class="orbit-kicker">${node.group === "thesis" ? "BUILD THESIS / EXPLORING" : "TOOL IN MY ORBIT"}</p>
      <div class="toolkit-inspector-head">
        <span class="toolkit-logo toolkit-logo--large" aria-hidden="true"><img src="${node.logo}" alt=""/></span>
        <div>
          <h3>${node.label}</h3>
          <p>${node.meta || node.note || ""}</p>
        </div>
      </div>
      <p class="toolkit-desc">${node.desc || ""}</p>
      ${node.why ? `<div class="orbit-why"><span>WHY IT MADE THE CUT</span><p>${node.why}</p></div>` : ""}
      ${relatedIdeas.length ? `
        <div class="toolkit-related">
          <p class="orbit-mini-label">RELATED IDEAS</p>
          <div class="orbit-chip-list">
            ${relatedIdeas.map(idea => `<button class="orbit-chip" data-toolkit-action="idea" data-target="${idea.id}" type="button"><span>${idea.label}</span><small>Build thesis</small></button>`).join("")}
          </div>
        </div>` : ""}
      ${relatedProjects.length ? `
        <div class="toolkit-related">
          <p class="orbit-mini-label">SHIPPED BUILDS USING IT</p>
          <div class="orbit-chip-list">
            ${relatedProjects.map(project => `<button class="orbit-chip" data-toolkit-action="project" data-target="${project.projectId}" type="button"><span>${project.label}</span><small>Open project</small></button>`).join("")}
          </div>
        </div>` : ""}
      <div class="orbit-inspector-actions">
        <button class="btn ghost orbit-inspector-btn" data-toolkit-action="map" data-target="${node.id}" type="button">Locate in constellation</button>
      </div>
    `;
  }

  function selectToolkitGroup(groupId, { focusTab = false } = {}) {
    const group = TOOLKIT_GROUPS.find(item => item.id === groupId);
    if (!group) return;
    state.toolkitGroup = group.id;
    state.toolkitActiveId = group.ids[0];
    renderToolkitTabs();
    renderToolkitList();
    renderToolkitInspector();
    if (focusTab) {
      requestAnimationFrame(() => el.toolkitTabs?.querySelector(`[data-toolkit-group="${group.id}"]`)?.focus());
    }
  }

  function selectToolkitTool(id) {
    const node = byId.get(id);
    if (!node?.toolkitGroup) return;
    state.toolkitGroup = node.toolkitGroup;
    state.toolkitActiveId = node.id;
    updateToolkitListState();
    renderToolkitInspector();
  }

  function jumpToToolkit(id) {
    const node = byId.get(id);
    const toolkitNode = toolkitNodeFor(node) || node;
    if (!toolkitNode?.toolkitGroup) return;
    state.toolkitGroup = toolkitNode.toolkitGroup;
    state.toolkitActiveId = toolkitNode.id;
    renderToolkitTabs();
    renderToolkitList();
    renderToolkitInspector();
    el.toolkit?.scrollIntoView({ behavior: scrollMode(), block: "start" });
    requestAnimationFrame(() => {
      el.toolkitList?.querySelector(`[data-toolkit-tool="${toolkitNode.id}"]`)?.focus({ preventScroll: true });
    });
  }

  function openProject(projectId, launcher) {
    if (!projectId) return;
    const card = document.querySelector(`[data-project="${CSS.escape(projectId)}"]`);
    if (!card) return;
    state.lastProjectLauncher = launcher || document.activeElement;
    const details = card.closest("details");
    if (details) details.open = true;
    const trigger = card.querySelector(".project-preview-trigger");
    if (trigger) trigger.click();
  }

  function bindEvents() {
    el.filters?.addEventListener("click", event => {
      const button = event.target.closest("[data-orbit-filter]");
      if (!button) return;
      state.filter = button.dataset.orbitFilter;
      state.activeId = null;
      updateFilterUI();
      refreshOrbitView();
      renderMapInspector();
    });

    el.search?.addEventListener("input", () => {
      state.rawQuery = el.search.value.trim();
      state.query = normalizeSearch(state.rawQuery);
      state.activeId = null;
      refreshOrbitView();
      renderMapInspector();
    });

    el.reset?.addEventListener("click", () => {
      state.activeId = null;
      state.filter = "all";
      state.rawQuery = "";
      state.query = "";
      if (el.search) el.search.value = "";
      updateFilterUI();
      refreshOrbitView();
      renderMapInspector();
      el.search?.focus({ preventScroll: true });
    });

    el.directory?.addEventListener("click", event => {
      const button = event.target.closest("[data-orbit-target]");
      if (!button) return;
      selectNode(button.dataset.orbitTarget);
    });

    el.mapInspector?.addEventListener("click", event => {
      const action = event.target.closest("[data-orbit-action]");
      if (action) {
        const target = action.dataset.target;
        if (action.dataset.orbitAction === "project") openProject(target, action);
        else if (action.dataset.orbitAction === "toolkit") jumpToToolkit(target);
        else if (action.dataset.orbitAction === "dossier") openRadarDialog(byId.get(target), action);
        return;
      }
      const chip = event.target.closest("[data-orbit-target]");
      if (chip) selectNode(chip.dataset.orbitTarget, { focusControl: true });
    });

    el.radarGrid?.addEventListener("click", event => {
      const button = event.target.closest("[data-radar-id]");
      if (!button) return;
      openRadarDialog(byId.get(button.dataset.radarId), button);
    });

    if (el.radarDialog) {
      el.radarDialog.querySelector("#radar-dialog-close")?.addEventListener("click", () => el.radarDialog.close());
      el.radarDialog.addEventListener("click", event => {
        if (event.target === el.radarDialog) el.radarDialog.close();
      });
      el.radarDialog.querySelector("#radar-dialog-map")?.addEventListener("click", () => {
        const id = state.lastRadarNodeId;
        el.radarDialog.close();
        if (!id) return;
        requestAnimationFrame(() => selectNode(id, { scroll: true, focusControl: true }));
      });
      el.radarDialog.addEventListener("close", () => {
        window.__setCustomCursorLayer?.(document.body);
        const trigger = state.lastRadarTrigger;
        state.lastRadarTrigger = null;
        trigger?.focus({ preventScroll: true });
      });
    }

    el.toolkitTabs?.addEventListener("click", event => {
      const tab = event.target.closest("[data-toolkit-group]");
      if (!tab) return;
      selectToolkitGroup(tab.dataset.toolkitGroup, { focusTab: true });
    });

    el.toolkitTabs?.addEventListener("keydown", event => {
      const tabs = [...el.toolkitTabs.querySelectorAll("[role='tab']")];
      const index = tabs.indexOf(document.activeElement);
      if (index < 0) return;
      let next = index;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      selectToolkitGroup(tabs[next].dataset.toolkitGroup, { focusTab: true });
    });

    el.toolkitList?.addEventListener("click", event => {
      const button = event.target.closest("[data-toolkit-tool]");
      if (!button) return;
      selectToolkitTool(button.dataset.toolkitTool);
    });

    el.toolkitInspector?.addEventListener("click", event => {
      const action = event.target.closest("[data-toolkit-action]");
      if (!action) return;
      const target = action.dataset.target;
      if (action.dataset.toolkitAction === "map") {
        state.activeId = target;
        selectNode(target, { scroll: true, focusControl: true });
      } else if (action.dataset.toolkitAction === "project") {
        openProject(target, action);
      } else if (action.dataset.toolkitAction === "idea") {
        jumpToToolkit(target);
      }
    });

    el.projectDialog?.addEventListener("close", () => {
      if (!state.lastProjectLauncher) return;
      const launcher = state.lastProjectLauncher;
      state.lastProjectLauncher = null;
      launcher.focus({ preventScroll: true });
    });
  }

  buildMap();
  renderRadar();
  bindEvents();
  updateFilterUI();
  renderDirectory();
  updateMapState();
  updateStatus();
  renderMapInspector();
  renderToolkitTabs();
  renderToolkitList();
  renderToolkitInspector();
})();
