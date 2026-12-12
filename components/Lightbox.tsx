'use client';

import { useEffect } from 'react';

const SVG_NS = 'http://www.w3.org/2000/svg';

type IconShape = { tag: 'circle' | 'path'; attrs: Record<string, string> };

const ZOOM_ICON: IconShape[] = [
  { tag: 'circle', attrs: { cx: '11', cy: '11', r: '6.5' } },
  { tag: 'path', attrs: { d: 'M16 16l5 5M11 8v6M8 11h6' } },
];
const CLOSE_ICON: IconShape[] = [{ tag: 'path', attrs: { d: 'M6 6l12 12M18 6L6 18' } }];

/** Builds a stroked icon with DOM calls only. */
function icon(shapes: IconShape[]): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  const root: Record<string, string> = {
    viewBox: '0 0 24 24',
    width: '18',
    height: '18',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.8',
    'stroke-linecap': 'round',
    'aria-hidden': 'true',
  };
  for (const [name, value] of Object.entries(root)) svg.setAttribute(name, value);
  for (const shape of shapes) {
    const node = document.createElementNS(SVG_NS, shape.tag);
    for (const [name, value] of Object.entries(shape.attrs)) node.setAttribute(name, value);
    svg.appendChild(node);
  }
  return svg;
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function iconButton(className: string, label: string, shapes: IconShape[]): HTMLButtonElement {
  const button = element('button', className);
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.appendChild(icon(shapes));
  return button;
}

/**
 * Opens an article image in a full-size dialog. The credit line is shown in full, under the image, copied
 * from the article's own credit block, so it is never cut short. Works by delegation: it needs no change
 * to the article markup. The dialog is built only when an image is first opened.
 */
export function Lightbox() {
  useEffect(() => {
    let dialog: HTMLDialogElement | null = null;
    let frame: HTMLDivElement | null = null;
    let stageImg: HTMLImageElement | null = null;
    let titleEl: HTMLParagraphElement | null = null;
    let creditEl: HTMLDivElement | null = null;
    let sourceEl: HTMLAnchorElement | null = null;
    let zoomBtn: HTMLButtonElement | null = null;
    let closeBtn: HTMLButtonElement | null = null;
    let lastTrigger: HTMLElement | null = null;
    let stageEl: HTMLDivElement | null = null;
    let minimapEl: HTMLDivElement | null = null;
    let miniImg: HTMLImageElement | null = null;
    let miniView: HTMLSpanElement | null = null;
    let lastPointerType = 'mouse';
    let panFrame = 0;
    let panTarget = { x: 0, y: 0 };
    let pinch: { d0: number; s0: number; ax: number; ay: number } | null = null;
    let pinchEndedAt = 0;

    const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
    const isZoomed = () => !!frame?.classList.contains('is-zoomed');

    // Magnifier: with a mouse, the zoomed view follows the pointer. The pointer's position across the stage
    // maps to the same position across the image, so the stage's edges show the image's edges. A small
    // margin on each side means the edges are reached without pinning the pointer to the very border.
    const pan = (clientX: number, clientY: number) => {
      if (!stageEl) return;
      const box = stageEl.getBoundingClientRect();
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      const padX = Math.min(48, w * 0.12);
      const padY = Math.min(48, h * 0.12);
      const fx = clamp01((clientX - box.left - padX) / Math.max(1, w - 2 * padX));
      const fy = clamp01((clientY - box.top - padY) / Math.max(1, h - 2 * padY));
      stageEl.scrollLeft = fx * (stageEl.scrollWidth - w);
      stageEl.scrollTop = fy * (stageEl.scrollHeight - h);
    };

    // The minimap shows the whole picture with a frame around the part that is in view right now.
    const updateMinimap = () => {
      if (!isZoomed() || !stageEl || !stageImg || !minimapEl || !miniView) return;
      const s = stageEl.getBoundingClientRect();
      const i = stageImg.getBoundingClientRect();
      if (!i.width || !i.height) return;
      const left = s.left + stageEl.clientLeft;
      const top = s.top + stageEl.clientTop;
      const x0 = clamp01((Math.max(left, i.left) - i.left) / i.width);
      const x1 = clamp01((Math.min(left + stageEl.clientWidth, i.right) - i.left) / i.width);
      const y0 = clamp01((Math.max(top, i.top) - i.top) / i.height);
      const y1 = clamp01((Math.min(top + stageEl.clientHeight, i.bottom) - i.top) / i.height);
      miniView.style.left = `${x0 * 100}%`;
      miniView.style.top = `${y0 * 100}%`;
      miniView.style.width = `${Math.max(0, x1 - x0) * 100}%`;
      miniView.style.height = `${Math.max(0, y1 - y0) * 100}%`;
      // Keep the minimap clear of the stage's own scrollbars.
      minimapEl.style.setProperty('--scrollbar-y', `${stageEl.offsetWidth - stageEl.clientWidth}px`);
      minimapEl.style.setProperty('--scrollbar-x', `${stageEl.offsetHeight - stageEl.clientHeight}px`);
    };

    const build = () => {
      const el = element('dialog', 'lightbox');
      const frameEl = element('div', 'lightbox-frame');

      const toolbar = element('div', 'lightbox-toolbar');
      const zoom = iconButton('lightbox-zoom', 'Zoom in', ZOOM_ICON);
      zoom.setAttribute('aria-pressed', 'false');
      const close = iconButton('lightbox-close', 'Close', CLOSE_ICON);
      toolbar.append(zoom, close);

      const stage = element('div', 'lightbox-stage');
      const img = element('img');
      img.alt = '';
      stage.appendChild(img);

      // The stage scrolls; the minimap sits beside it in a wrapper so it stays put in the corner.
      const viewport = element('div', 'lightbox-viewport');
      const minimap = element('div', 'lightbox-minimap');
      minimap.setAttribute('aria-hidden', 'true');
      const mini = element('img');
      mini.alt = '';
      const view = element('span', 'lightbox-minimap-view');
      minimap.append(mini, view);
      viewport.append(stage, minimap);

      const caption = element('div', 'lightbox-caption');
      const title = element('p', 'lightbox-title');
      const credit = element('div', 'lightbox-credit');
      const source = element('a', 'lightbox-source');
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      caption.append(title, credit, source);

      frameEl.append(toolbar, viewport, caption);
      el.appendChild(frameEl);

      dialog = el;
      frame = frameEl;
      stageImg = img;
      stageEl = stage;
      minimapEl = minimap;
      miniImg = mini;
      miniView = view;
      titleEl = title;
      creditEl = credit;
      sourceEl = source;
      zoomBtn = zoom;
      closeBtn = close;
      document.body.appendChild(el);

      close.addEventListener('click', () => closeDialog());
      // The toolbar button zooms in on the middle of the picture.
      zoom.addEventListener('click', () => {
        const on = !isZoomed();
        setZoom(on);
        if (on) {
          requestAnimationFrame(() => {
            stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
            stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2;
            updateMinimap();
          });
        }
      });
      stage.addEventListener('pointerdown', (e) => {
        lastPointerType = e.pointerType;
      });
      // Clicking the image itself toggles zoom too (the cursor already says zoom-in / zoom-out).
      // With a mouse, zooming in starts the magnifier at the pointer. With touch, the tapped spot is centred
      // and the picture is then panned by dragging.
      img.addEventListener('click', (e) => {
        // A pinch can end with a stray click from the last finger; it should not toggle zoom.
        if (Date.now() - pinchEndedAt < 400) return;
        if (isZoomed()) {
          setZoom(false);
          return;
        }
        const pointer = (e as PointerEvent).pointerType || lastPointerType;
        const box = img.getBoundingClientRect();
        const fx = box.width ? (e.clientX - box.left) / box.width : 0.5;
        const fy = box.height ? (e.clientY - box.top) / box.height : 0.5;
        setZoom(true);
        requestAnimationFrame(() => {
          if (pointer === 'mouse') {
            pan(e.clientX, e.clientY);
          } else {
            stage.scrollLeft = fx * img.offsetWidth - stage.clientWidth / 2;
            stage.scrollTop = fy * img.offsetHeight - stage.clientHeight / 2;
          }
          updateMinimap();
        });
      });
      stage.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || !isZoomed()) return;
        panTarget = { x: e.clientX, y: e.clientY };
        if (!panFrame) {
          panFrame = requestAnimationFrame(() => {
            panFrame = 0;
            if (isZoomed()) pan(panTarget.x, panTarget.y);
          });
        }
      });
      // Touch: one finger drags the picture (native scrolling; the stage's touch-action allows panning only),
      // two fingers pinch to zoom in and out around the point between them and can drag while pinching.
      // Pinching back down to the fitted size leaves zoom.
      const fingers = (t: TouchList) => {
        const a = t[0];
        const b = t[1];
        return { d: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 };
      };
      stage.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length !== 2) return;
          e.preventDefault();
          const f = fingers(e.touches);
          const box = img.getBoundingClientRect();
          pinch = {
            d0: Math.max(1, f.d),
            s0: scale,
            ax: clamp01((f.x - box.left) / box.width),
            ay: clamp01((f.y - box.top) / box.height),
          };
        },
        { passive: false },
      );
      stage.addEventListener(
        'touchmove',
        (e) => {
          if (!pinch || e.touches.length !== 2) return;
          e.preventDefault();
          const f = fingers(e.touches);
          const next = pinch.s0 * (f.d / pinch.d0);
          if (next <= 1 && scale > 1) {
            applyScale(1);
          } else if (next > 1) {
            if (scale === 1) {
              // Growing from the fitted size: anchor on the point of the picture under the fingers now.
              const box = img.getBoundingClientRect();
              pinch.ax = clamp01((f.x - box.left) / box.width);
              pinch.ay = clamp01((f.y - box.top) / box.height);
            }
            applyScale(next, { x: f.x, y: f.y, ax: pinch.ax, ay: pinch.ay });
          }
        },
        { passive: false },
      );
      const endPinch = (e: TouchEvent) => {
        if (!pinch || e.touches.length >= 2) return;
        pinch = null;
        pinchEndedAt = Date.now();
        if (scale < 1.05) applyScale(1);
      };
      stage.addEventListener('touchend', endPinch);
      stage.addEventListener('touchcancel', endPinch);
      stage.addEventListener('scroll', updateMinimap, { passive: true });
      img.addEventListener('load', updateMinimap);
      // A click on the backdrop (outside the frame) closes the dialog.
      el.addEventListener('click', (e) => {
        if (e.target === el) closeDialog();
      });
      el.addEventListener('close', () => {
        lastTrigger?.focus({ preventScroll: true });
      });
    };

    // Zoom is a scale of the image's fitted on-screen width, not of the stage: small originals (Ptolemy's
    // Canon is 371px wide) are already shown at full size, and a stage-relative width let the flex item shrink
    // back to that size, so zooming visibly did nothing. flex: none stops the shrink.
    const ZOOM_FACTOR = 2.25; // click, tap and the toolbar button
    const MAX_SCALE = 5; // pinch
    let scale = 1;
    let fitWidth = 0;

    /**
     * Sets the zoom level (1 = fitted). With an anchor, the image point at anchor (ax, ay, as fractions of the
     * image) is kept under the screen point (x, y): that is how a pinch zooms around the fingers.
     */
    const applyScale = (next: number, anchor?: { x: number; y: number; ax: number; ay: number }) => {
      if (!stageImg || !stageEl) return;
      const wasZoomed = scale > 1;
      if (next <= 1) {
        scale = 1;
        stageImg.style.removeProperty('flex');
        stageImg.style.removeProperty('align-self');
        stageImg.style.removeProperty('max-width');
        stageImg.style.removeProperty('max-height');
        stageImg.style.removeProperty('height');
        stageImg.style.removeProperty('width');
      } else {
        if (!wasZoomed) {
          fitWidth = stageImg.getBoundingClientRect().width;
          stageImg.style.flex = 'none';
          // The stage is a capped-height flex row, so a stretched image kept the old height and
          // object-fit: contain letterboxed the picture at the same size. Opt out of the stretch.
          stageImg.style.alignSelf = 'flex-start';
          stageImg.style.maxWidth = 'none';
          stageImg.style.maxHeight = 'none';
          stageImg.style.height = 'auto';
        }
        scale = Math.min(MAX_SCALE, next);
        stageImg.style.width = `${Math.round(fitWidth * scale)}px`;
      }
      const on = scale > 1;
      if (on !== wasZoomed) {
        frame?.classList.toggle('is-zoomed', on);
        zoomBtn?.setAttribute('aria-pressed', String(on));
        zoomBtn?.setAttribute('aria-label', on ? 'Zoom out' : 'Zoom in');
        // While zoomed, the stage can take focus so the arrow keys can move around the picture.
        if (on) {
          stageEl.tabIndex = 0;
          stageEl.setAttribute('role', 'group');
          stageEl.setAttribute('aria-label', 'Zoomed image. Use the arrow keys to move around it.');
        } else {
          if (document.activeElement === stageEl) zoomBtn?.focus();
          stageEl.removeAttribute('tabindex');
          stageEl.removeAttribute('role');
          stageEl.removeAttribute('aria-label');
        }
      }
      if (!on) {
        stageEl.scrollLeft = 0;
        stageEl.scrollTop = 0;
        return;
      }
      if (anchor) {
        const box = stageImg.getBoundingClientRect();
        stageEl.scrollLeft += box.left + anchor.ax * box.width - anchor.x;
        stageEl.scrollTop += box.top + anchor.ay * box.height - anchor.y;
      }
      updateMinimap();
    };
    const setZoom = (on: boolean) => applyScale(on ? ZOOM_FACTOR : 1);

    const open = (image: HTMLImageElement, trigger?: HTMLElement) => {
      const block = image.closest<HTMLElement>('.dss-block');
      if (!dialog) build();
      if (!dialog || !stageImg || !titleEl || !creditEl || !sourceEl) return;

      lastTrigger = trigger ?? ((image.closest('a') as HTMLElement | null) ?? image);
      const title = block?.querySelector('.dss-lead')?.textContent?.trim() ?? image.alt;
      stageImg.src = image.currentSrc || image.src;
      stageImg.alt = image.alt;
      if (miniImg) miniImg.src = stageImg.src;
      titleEl.textContent = title;
      dialog.setAttribute('aria-label', title);

      // Copy the article's own credit block, links and line breaks included, so nothing is paraphrased.
      const ref = block?.querySelector('.ref');
      creditEl.replaceChildren(...(ref ? Array.from(ref.cloneNode(true).childNodes) : []));

      const link = image.closest('a');
      const href = link?.getAttribute('href') ?? '';
      if (href) {
        sourceEl.href = href;
        sourceEl.hidden = false;
        sourceEl.textContent = 'View source';
      } else {
        sourceEl.hidden = true;
        sourceEl.removeAttribute('href');
      }

      setZoom(false);
      dialog.showModal();
      closeBtn?.focus();
    };

    const closeDialog = () => dialog?.close();

    const onClick = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const target = event.target as Element | null;
      const image = target?.closest?.('main .dss-block img') as HTMLImageElement | null;
      if (!image) return;
      event.preventDefault();
      event.stopPropagation();
      open(image);
    };

    document.addEventListener('click', onClick, true);
    window.addEventListener('resize', updateMinimap);

    // A separate "Enlarge image" button per figure, so keyboard users can open the lightbox. The image's own
    // link (to the source) is not changed, and the lightbox's "View source" link is still there.
    const zoomButtons: HTMLButtonElement[] = [];
    document.querySelectorAll<HTMLImageElement>('main .dss-block p.img img').forEach((image) => {
      const holder = image.closest<HTMLElement>('p.img');
      if (!holder) return;
      const button = iconButton('image-zoom', 'Enlarge image', ZOOM_ICON);
      button.addEventListener('click', (event) => {
        event.preventDefault();
        open(image, button);
      });
      holder.appendChild(button);
      zoomButtons.push(button);
    });

    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('resize', updateMinimap);
      if (panFrame) cancelAnimationFrame(panFrame);
      zoomButtons.forEach((button) => button.remove());
      dialog?.remove();
    };
  }, []);

  return null;
}
