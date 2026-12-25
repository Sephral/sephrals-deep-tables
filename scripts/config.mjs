/**
 * Constants and small helpers shared by the scripts of the module. The module runs on Foundry 13 and 14, so it uses
 * game.i18n instead of the v14 global _loc.
 */

import {showDice} from "./draw.mjs";

/** The id of this module. */
export const MODULE_ID = "sephrals-deep-tables";

/** The folder of the module's templates. */
export const TEMPLATES = `modules/${MODULE_ID}/templates`;

/** The Foundry versions the module was verified against (see the self test). */
export const TESTED_VERSIONS = {core: "14.371"};

/**
 * Read a setting of this module.
 * @param {string} key
 * @returns {*}
 */
export function setting(key) {
  return game.settings.get(MODULE_ID, key);
}

/**
 * Localize a key, with optional data.
 * @param {string} key
 * @param {object} [data]
 * @returns {string}
 */
export function t(key, data) {
  return data ? game.i18n.format(key, data) : game.i18n.localize(key);
}

/**
 * A formula as the reader writes it: 1d20 in English, 1W20 in German.
 * @param {string} formula
 * @returns {string}
 */
export function diceText(formula) {
  return showDice(formula, t("SDT.Dice.letter"));
}

/**
 * Escape a value for HTML.
 * @param {*} value
 * @returns {string}
 */
export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;",
    "'": "&#39;"})[ch]);
}

/**
 * Is a window open or on its way? While an application renders, its "rendered" flag is false, and a redraw asked
 * for in that moment would be lost.
 * @param {ApplicationV2|undefined} app
 * @returns {boolean}
 */
export function isShown(app) {
  const states = foundry.applications.api.ApplicationV2.RENDER_STATES;
  return !!app && ((app.state === states.RENDERED) || (app.state === states.RENDERING));
}

/**
 * Open Foundry's settings on the tab of this module.
 */
export async function openSettings() {
  const sheet = game.settings.sheet;
  await sheet.render({force: true});
  try {
    sheet.changeTab(MODULE_ID, "categories");
  } catch(err) {
    console.warn(`${MODULE_ID} | The settings have no tab for this module`, err);
  }
  sheet.bringToFront?.();
}

/**
 * Put a gear into the title bar of a window that opens the settings of this module.
 * @param {HTMLElement} frame   The window frame
 */
export function addSettingsGear(frame) {
  const header = frame?.querySelector(".window-header");
  if ( !header || header.querySelector(".sdt-settings") ) return;
  const gear = document.createElement("button");
  gear.type = "button";
  gear.className = "header-control icon fa-solid fa-gear sdt-settings";
  gear.dataset.tooltip = t("SDT.gear");
  gear.setAttribute("aria-label", t("SDT.gear"));
  gear.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    openSettings();
  });
  const anchor = header.querySelector("[data-action=toggleControls]") ?? header.querySelector("[data-action=close]");
  if ( anchor ) anchor.before(gear);
  else header.append(gear);
}

/**
 * The image of a result or table, or a plain dice icon.
 * @param {string|null|undefined} src
 * @returns {string}
 */
export function imageOr(src) {
  return src || "icons/svg/d20-grey.svg";
}

/**
 * Is a module active?
 * @param {string} id
 * @returns {boolean}
 */
export function isActive(id) {
  return !!game.modules.get(id)?.active;
}

/**
 * An update that removes one key of a document: Foundry 14 wants a ForcedDeletion operator, 13 the "-=" syntax.
 * @param {string} parent   The path of the object holding the key
 * @param {string} key
 * @returns {object}
 */
export function removeKey(parent, key) {
  const Forced = foundry.data?.operators?.ForcedDeletion;
  return Forced ? {[`${parent}.${key}`]: new Forced()} : {[`${parent}.-=${key}`]: null};
}

/**
 * An update that replaces a whole object instead of merging into it: Foundry 14 wants a ForcedReplacement operator,
 * 13 the "==" syntax.
 * @param {string} parent   The path of the object holding the key
 * @param {string} key
 * @param {object} value
 * @returns {object}
 */
export function replaceKey(parent, key, value) {
  const Forced = foundry.data?.operators?.ForcedReplacement;
  return Forced ? {[`${parent}.${key}`]: Forced.create(value)} : {[`${parent}.==${key}`]: value};
}
