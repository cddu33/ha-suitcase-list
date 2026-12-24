import { css } from "lit";
import { drawingStyles } from "./drawings";

export const styles = [
  drawingStyles,
  css`
    :host {
      display: block;
      -webkit-tap-highlight-color: transparent;
      color: var(--primary-text-color, #212121);
      /* A number at the edge of the picture is a little outside it. */
      overflow-x: clip;
      font-family: var(--ha-font-family-body, Roboto, sans-serif);
      font-size: var(--ha-font-size-m, 14px);
      line-height: 1.45;
      --card: var(--ha-card-background, var(--card-background-color, #fff));
      --radius: var(--ha-card-border-radius, 12px);
      --border: var(--ha-card-border-color, var(--divider-color, #e0e0e0));
      --secondary: var(--secondary-text-color, #727272);
      --accent: var(--primary-color, #009ac7);
      --tint: color-mix(in srgb, var(--accent) 16%, transparent);
      --ha-button-height: 48px;
      --ha-icon-button-size: 48px;
    }
    * {
      box-sizing: border-box;
    }
    .page {
      container-type: inline-size;
      max-width: 1240px;
      margin: 0 auto;
      padding: 16px;
    }
    h2 {
      margin: 24px 0 8px;
      font-size: var(--ha-font-size-l, 16px);
      font-weight: var(--ha-font-weight-medium, 500);
    }
    .right > h2:first-child {
      margin-top: 0;
    }
    p {
      margin: 8px 0;
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    button {
      font: inherit;
      color: inherit;
      background: none;
      border: 0;
      cursor: pointer;
    }
    :focus {
      outline: none;
    }
    :focus-visible {
      outline: 3px solid var(--accent);
      outline-offset: 2px;
    }
    .secondary,
    .hint {
      color: var(--secondary);
    }
    .hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .loading {
      display: flex;
      justify-content: center;
      padding: 64px;
    }

    .places {
      display: flex;
      gap: 4px;
      padding: 4px;
      margin-bottom: 16px;
      border-radius: 28px;
      background: color-mix(
        in srgb,
        var(--primary-text-color, #212121) 8%,
        transparent
      );
    }
    .places button {
      flex: 1;
      min-width: 0;
      min-height: 48px;
      padding: 4px;
      border-radius: 24px;
      font-weight: var(--ha-font-weight-medium, 500);
    }
    .places [aria-checked="true"] {
      background: color-mix(in srgb, var(--accent) 26%, var(--card));
      box-shadow: 0 1px 3px rgb(0 0 0 / 28%);
    }
    .count {
      display: inline-block;
      min-width: 20px;
      margin-inline-start: 2px;
      padding: 0 6px;
      border-radius: 10px;
      font-size: 12px;
      line-height: 20px;
      background: color-mix(in srgb, var(--accent) 26%, transparent);
    }

    .picture {
      position: relative;
      /* The whole picture, whatever its shape: never cut, never larger than the screen. */
      width: min(100%, calc(66vh * var(--ratio)));
      aspect-ratio: var(--ratio);
      margin: 0 auto;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }
    /* Two fingers are for the zoom, one still scrolls the page. */
    .picture {
      touch-action: pan-x pan-y;
    }
    .sheet {
      position: relative;
      width: calc(100% * var(--scale));
      aspect-ratio: var(--ratio);
    }
    .picture.zoomed {
      overflow: auto;
      scrollbar-width: none;
      border-radius: var(--radius);
    }
    .picture.zoomed::-webkit-scrollbar {
      display: none;
    }
    .tools {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 48px;
      margin-top: 4px;
    }
    .level {
      min-width: 72px;
      min-height: 48px;
      border-radius: 24px;
      font-variant-numeric: tabular-nums;
    }
    .level:disabled,
    .icon-button:disabled {
      color: var(--disabled-text-color, #9e9e9e);
      cursor: default;
    }
    .full-button {
      margin-inline-start: 16px;
    }

    .stage[popover] {
      position: fixed;
      inset: 0;
      display: flex;
      flex-direction: column;
      width: 100%;
      max-width: none;
      height: 100%;
      max-height: none;
      margin: 0;
      padding: var(--safe-area-inset-top, 0px) var(--safe-area-inset-right, 0px)
        var(--safe-area-inset-bottom, 0px) var(--safe-area-inset-left, 0px);
      border: 0;
      color: inherit;
      background: var(--primary-background-color, #fafafa);
      overflow: hidden;
    }
    [popover] .frame {
      flex: 1;
      min-height: 0;
      container-type: size;
    }
    [popover] .picture {
      display: grid;
      place-content: safe center;
      width: 100%;
      height: 100%;
      padding: 24px;
      aspect-ratio: auto;
      overflow: auto;
      overscroll-behavior: contain;
      scrollbar-width: none;
      border-radius: 0;
    }
    [popover] .picture.placing {
      box-shadow: inset 0 0 0 4px var(--accent);
    }
    [popover] .sheet {
      width: calc(
        min(100cqw - 48px, (100cqh - 48px) * var(--ratio)) * var(--scale)
      );
    }
    [popover] .banner {
      margin: 0;
      border-radius: 0;
    }
    [popover] .hint {
      margin: 0 16px 12px;
    }
    [popover] .selected-card {
      width: min(560px, 100% - 16px);
      margin: 4px auto 8px;
    }

    .picture.editable:not(.waiting) {
      cursor: pointer;
    }
    .picture.placing {
      cursor: crosshair;
      border-radius: var(--radius);
      box-shadow: 0 0 0 4px var(--accent);
    }
    .drawing,
    .photo,
    .message {
      border-radius: var(--radius);
      overflow: hidden;
    }
    .photo {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
    .message {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      height: 100%;
      padding: 24px;
      text-align: center;
      background: var(--card);
      border: 1px dashed var(--border);
    }

    .marker {
      position: absolute;
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      padding: 0;
      margin: -24px 0 0 -24px;
      border-radius: 50%;
      z-index: 1;
    }
    .editable .marker {
      cursor: grab;
      /* Only here: the page scrolls from everywhere else. */
      touch-action: none;
    }
    .placing .marker {
      cursor: inherit;
      opacity: 0.6;
      touch-action: auto;
    }
    .number {
      flex: none;
      display: grid;
      place-items: center;
      min-width: 34px;
      height: 34px;
      padding: 0 6px;
      border-radius: 17px;
      font-size: 16px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: #fff;
      background: #16222e;
      border: 2px solid #fff;
      box-shadow:
        0 0 0 1px rgb(0 0 0 / 45%),
        0 2px 6px rgb(0 0 0 / 45%);
      transition:
        transform 120ms,
        background-color 120ms;
    }
    .marker.selected {
      z-index: 2;
    }
    .marker.selected .number {
      color: #16222e;
      background: #ffd54f;
      transform: scale(1.18);
    }
    .marker.dragged {
      z-index: 3;
      cursor: grabbing;
    }
    .marker.dragged .number {
      transform: scale(1.35);
    }
    .marker:focus-visible {
      outline: 3px solid #fff;
      outline-offset: -1px;
      box-shadow: 0 0 0 6px #16222e;
    }

    .alert,
    ha-alert {
      display: block;
      margin: 12px 0;
    }
    .alert {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 8px 8px 16px;
      border-radius: var(--radius);
      background: color-mix(
        in srgb,
        var(--warning-color, #ffa600) 20%,
        transparent
      );
    }
    .alert.error {
      background: color-mix(
        in srgb,
        var(--error-color, #db4437) 18%,
        transparent
      );
    }
    .banner,
    .busy {
      margin: 12px 0;
      padding: 8px 8px 8px 16px;
      border-radius: var(--radius);
    }
    .banner {
      margin-top: 0;
      background: var(--tint);
      font-weight: var(--ha-font-weight-medium, 500);
    }
    .banner .actions {
      padding: 0;
    }
    .banner > span {
      display: block;
      padding-top: 8px;
    }
    .busy {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .busy {
      min-height: 48px;
      background: var(--tint);
    }
    .hint {
      text-align: center;
    }

    .card {
      overflow: hidden;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }
    .selected-card {
      margin-top: 12px;
    }
    .card li + li {
      border-top: 1px solid var(--border);
    }
    .row {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      min-height: 56px;
      padding: 4px 8px 4px 16px;
      text-align: start;
    }
    button.row:focus-visible {
      outline-offset: -3px;
    }
    .row.current {
      background: var(--tint);
    }
    .row .text {
      flex: 1;
      min-width: 0;
    }
    .name,
    .text .secondary {
      display: block;
      overflow-wrap: anywhere;
    }
    .name {
      font-size: var(--ha-font-size-l, 16px);
    }
    .icon-button {
      flex: none;
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      padding: 0;
      border-radius: 50%;
    }
    .icon {
      width: 24px;
      height: 24px;
      fill: currentColor;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 4px 8px;
      padding: 4px 8px 8px;
    }
    .actions.start {
      justify-content: center;
      padding: 0;
    }
    .photo-actions {
      margin-top: 16px;
      text-align: center;
    }
    /* Without a touch screen, "take" would only open the files. */
    @media not all and (any-pointer: coarse) {
      .camera-only {
        display: none;
      }
    }

    .button {
      min-height: 48px;
      padding: 0 16px;
      border-radius: 24px;
      font-weight: var(--ha-font-weight-medium, 500);
      /* Darker or lighter than the accent: readable on every card. */
      color: color-mix(
        in srgb,
        var(--accent) 68%,
        var(--primary-text-color, #212121)
      );
    }
    .button.accent {
      color: var(--text-primary-color, #fff);
      background: color-mix(in srgb, var(--accent) 82%, #000);
    }
    .button.danger {
      color: #fff;
      background: color-mix(in srgb, var(--error-color, #db4437) 86%, #000);
    }
    .button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    @media (hover: hover) {
      .button.plain:not(:disabled):hover,
      .icon-button:not(:disabled):hover,
      .level:not(:disabled):hover,
      button.row:not(.current):hover {
        background: color-mix(in srgb, var(--accent) 10%, transparent);
      }
    }

    .choices {
      margin: 0 -8px;
    }
    .choices .row {
      border-radius: var(--radius);
    }
    .preview {
      display: block;
      max-width: 100%;
      max-height: 36vh;
      margin: 0 auto 12px;
      border-radius: var(--radius);
    }

    .spinner {
      flex: none;
      width: 24px;
      height: 24px;
      border: 3px solid var(--tint);
      border-top-color: var(--accent);
      border-radius: 50%;
      animation: turn 1s linear infinite;
    }
    @keyframes turn {
      to {
        transform: rotate(1turn);
      }
    }

    @container (min-width: 760px) {
      .places {
        max-width: 480px;
      }
      .columns {
        display: grid;
        grid-template-columns: minmax(0, 1.7fr) minmax(280px, 1fr);
        grid-template-rows: auto 1fr;
        column-gap: 24px;
        align-items: start;
      }
      .right {
        grid-column: 2;
        grid-row: 1 / span 2;
      }
    }
    @container (max-width: 759px) {
      .right > h2:first-child {
        margin-top: 24px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .number {
        transition: none;
      }
      .spinner {
        animation-duration: 6s;
      }
    }
  `,
];
