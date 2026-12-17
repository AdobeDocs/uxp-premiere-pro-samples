/*************************************************************************
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 * Copyright 2024 Adobe
 * All Rights Reserved.
 *
 * NOTICE: Adobe permits you to use, modify, and distribute this file in
 * accordance with the terms of the Adobe license agreement accompanying
 * it. If you have received this file from a source other than Adobe,
 * then your use, modification, or distribution of it requires the prior
 * written permission of Adobe.
 **************************************************************************/

import type {
  premierepro,
  AudioClipTrackItem,
  Guid,
  ProjectItem,
  Sequence,
  VideoClipTrackItem,
} from "@adobe/premierepro";

import {
  getPreferenceSetting,
  setPreferenceSetting,
} from "./src/appPreference";
import { getManifestForFile } from "./src/c2pa";
import {
  addDragAndDropFiles,
  clearDragAndDropFiles,
  renderDragAndDropList,
} from "./src/dragAndDrop";
import {
  addEffects,
  addMultipleEffects,
  addVocalEnhancerEffect,
  createPreset,
  getComponentInstanceName,
  getEffectsName,
  removeEffects,
  setComponentInstanceName,
} from "./src/effects";
import {
  encodeFile,
  encodeFirstSelectedProjectItem,
  exportSequenceWithArea,
  launchEncoder,
  startBatchEncode,
  toggleEmbeddedXMP,
  toggleSidecarXMP,
} from "./src/encoderManager";
import { addEncoderListeners, addProjSeqListeners } from "./src/eventManager";
import {
  exportSequence,
  exportSequenceFrame,
  getExportFileExtension,
} from "./src/export";
import {
  importAeComponent,
  importAllAeComponents,
  importFiles,
  importSequences,
} from "./src/import";
import {
  addKeyframe,
  getInterpolation,
  getKeyframe,
  getKeyframes,
  getStartValue,
  isColor,
  isKeyframe,
  isMogrtComment,
  isMogrtText,
  isPointKeyframe,
  printMogrtCommentParamDetails,
  printMogrtTextParamDetails,
  setInterpolation,
  setMogrtTextParamDetails,
  setValue,
} from "./src/keyframe";
import {
  createMarkerChapter,
  createMarkerComment,
  createMarkerFlashCuePoint,
  createMarkerWeblink,
  getSequenceMarkerInfo,
  moveMarker,
  removeMarker,
  setFirstSequenceMarkerColor,
} from "./src/markers";
import { purgeMediaCache } from "./src/mediaManager";
import {
  addPropertiesToMetadataSchema,
  getProjectColumnsMetadata,
  getProjectMetadata,
  getProjectPanelMetadata,
  getXMPMetadata,
  setProjectMetadata,
  setProjectPanelMetadata,
  setXMPMetadata,
} from "./src/metadata";
import { setSDKEventMessage } from "./src/pluginSupport";
import {
  getActiveProduction,
  getScratchDiskSettings,
} from "./src/prProduction";
import {
  closeProject,
  getActiveProject,
  getActiveSequence,
  getAllSequences,
  getCurrentGraphicsWhiteLuminance,
  getInsertionBin,
  getProjectFromId,
  getSupportedGraphicsWhiteLuminances,
  isProjectFile,
  openInputProject,
  openProject,
  openSequence,
  pauseGrowing,
  printOpenProjectDetails,
  saveAsProject,
  saveProject,
} from "./src/project";
import {
  exportAAF,
  exportAsFinalCutProXML,
  exportAsOpenTimelineIO,
} from "./src/projectConverter";
import {
  attachProxy,
  changeMediaFilePath,
  checkIfSelectedProjectItemsAreStills,
  clearInOutPoint,
  createAdjustmentLayer,
  createBin,
  createColorMatte,
  createSmartBin,
  createSubClips,
  createTransparentVideo,
  detachProxiesFromClipProjectItems,
  getFirstProjectItemColorLabel,
  getFirstProjectItemId,
  getFirstProjectItemType,
  getMediaFilePath,
  getMediaInfo,
  getOriginatingProjectPath,
  getProjectFromViewId,
  getProjectItems,
  getProjectViewIds,
  getSelectedProjectItems,
  getSelectedProjectItemsFromViewId,
  moveItem,
  printSelectedAudioChannelCount,
  printSelectedAudioChannelType,
  printSelectedProjectItemComponentChains,
  printSelectedVideoFrameRect,
  refreshMedia,
  removeItem,
  renameBin,
  renameFirstSelectedProjectItem,
  setFirstProjectItemColorLabel,
  setFootageInterpretation,
  setInOutPoint,
  setInPoint,
  setMediaStart,
  setOutPoint,
  setOverrideFrameRate,
  setOverridePixelAspectRatio,
  setScaleToFrameSize,
} from "./src/projectPanel";
import {
  clearSampleSequenceProperty,
  getSequenceSampleProperty,
  setSampleSequenceProperty,
} from "./src/properties";
import {
  addHandlesToTrackItem,
  changeSelectedTrackItemSpeed,
  checkIsDoneAnalyzingForVideoEffects,
  checkTrackIsLocked,
  checkTrackIsTargeted,
  closeSequence,
  createSequence,
  createSequenceFromMedia,
  createSubsequence,
  getCaptionTrackCount,
  getCaptionTrackDetails,
  getSequence,
  getSequenceSelection,
  getVideoFrameRate,
  getVideoSettingsInfo,
  getVideoTrack,
  renameFirstSelectedTrackItem,
  renameTrack,
  setActiveSequence,
  setSequenceInOutPoint,
  setSequenceSelection,
  setSequenceSettings,
  setVideoFrameRate,
  toggleTrackLocked,
  toggleTrackTargeted,
  trimSelectedItem,
} from "./src/sequence";
import {
  cloneSelectedTrackItem,
  insertMogrt,
  insertTrackItem,
  overwriteTrackItem,
  razorAllTracksAtSelection,
  razorVideoTracksAtSelection,
  removeSelectedTrackItems,
} from "./src/sequenceEditor";
import {
  getIngestEnabled,
  getScratchDiskSetting,
  setIngestEnabled,
  setScratchDiskSettings,
} from "./src/settings";
import {
  closeAllClips,
  closeClip,
  getPosition,
  getProjectItemAtSourceMonitor,
  openFilePath,
  openProjectItem,
  play,
  setPosition as setSourceMonitorPosition,
} from "./src/sourceMonitor";
import { logActiveSequenceTimecode, logTimecodeAsTickTime } from "./src/tickTime";
import {
  exportTranscript,
  hasTranscript,
  importTranscript,
  transcribeClipProjectItem,
} from "./src/transcript";
import {
  addTransitionEnd,
  addTransitionStart,
  getTransitionNames,
  removeTransitionStart,
} from "./src/transition";
import { log, clearLog, registerClick } from "./src/utils";
import {
  logFullHostNameAndVersion,
  logHostApplicationPath,
  logHostBackgroundColor,
  logHostInfo,
} from "./src/uxpHost";
import {
  getWorkAreaInPoint,
  getWorkAreaOutPoint,
  setWorkAreaInOutPoints,
  setWorkAreaInPoint,
  setWorkAreaOutPoint
} from "./src/workAreaUtils";
import { setupWorkspaces, setWorkspace } from "./src/workspacesManager";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const ppro = require("premierepro") as premierepro;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const uxp = require("uxp") as typeof import("uxp");

const { entrypoints } = uxp;

const PREMIERE_MEDIA_EXTENSIONS = [
  "aac",
  "aif",
  "aiff",
  "asf",
  "asnd",
  "avi",
  "3g2",
  "3gp",
  "bmp",
  "dib",
  "rle",
  "braw",
  "bwf",
  "chproj",
  "cine",
  "crm",
  "dng",
  "dpx",
  "dv",
  "exr",
  "f4v",
  "gif",
  "heic",
  "heif",
  "jpe",
  "jpeg",
  "jfif",
  "jpg",
  "m4a",
  "m4v",
  "m2t",
  "m2ts",
  "m2v",
  "mov",
  "mp3",
  "mp4",
  "mpe",
  "mpeg",
  "mpg",
  "mts",
  "mxf",
  "mxr",
  "png",
  "prproj",
  "psd",
  "r3d",
  "rush",
  "scc",
  "srt",
  "sxr",
  "tga",
  "icb",
  "vda",
  "vst",
  "tif",
  "tiff",
  "vob",
  "wav",
  "webm",
  "wma",
  "wmv",
  "xml",
];

// Configure entrypoints for use by UXP during different lifecycle events
// for each of the panels or commands defined in the manifest.json file.
entrypoints.setup({
  plugin: {
    create(this: UxpPluginInfo) {
      console.log("Plugin created!");
    },
    destroy(this: UxpPluginInfo) {
      console.log("Plugin destroyed!");
    },
  },
  panels: {
    // @ts-expect-error - entrypoints.setup is, unfortunately, incorrectly typed
    // for panels and commands.
    // See: https://github.com/adobe/cc-ext-uxp-types/issues/5
    samplepanel: {
      create(this: UxpPanelInfo, _rootNode: HTMLElement) {
        console.log(`Panel ${this.id} created!`);
      },
      destroy(this: UxpPanelInfo, _rootNode: HTMLElement, _data: string | undefined) {
        // `data` is not currently used (undefined)
      },
      hide(this: UxpPanelInfo, _rootNode: HTMLElement, _data: string | undefined) {
        // Add custom cleanup logic here when the panel is hidden.
        // `data` is not currently used (undefined)
      },
      show(this: UxpPanelInfo, _rootNode: HTMLElement, _data: string | undefined) {
        // Add custom initialization logic here when the panel is shown.
        // `data` is not currently used (undefined)
        log("Ready");
      },
      menuItems: [
        {
          id: "open-project",
          label: "Open Project...",
          enabled: true,
          checked: false,
        },
        {
          id: "submenu1",
          label: "Example Submenu",
          enabled: true,
          checked: false,
          submenu: [
            {
              id: "submenu-item1",
              label: "Submenu Item 1",
              enabled: true,
              checked: false,
            },
            {
              id: "submenu-item2",
              label: "Submenu Item 2",
              enabled: false,
              checked: false,
            },
          ],
        },
        { id: "separator", label: "-" },
        {
          id: "reload",
          label: "Reload Panel",
          enabled: true,
          checked: false,
        },
        // Shorthand for a separator menu item.
        "-",
        {
          id: "toggle-checked",
          label: "Toggle Checked",
          enabled: true,
          checked: false,
        },
      ],
      invokeMenu(this: UxpPanelInfo, id: string) {
        switch (id) {
          case "open-project":
            openProjectClicked();
            break;

          case "reload":
            window.location.reload();
            break;

          case "toggle-checked":
            this.menuItems.getItem(id).checked = !this.menuItems.getItem(id).checked;
            break;

          case "submenu-item1":
            log("Submenu item 1 clicked");
            break;

          case "submenu-item2":
            log("Submenu item 2 clicked");
            break;

          default:
            log(`Unknown menu item invoked: ${id}`, "red");
            break;
        }
      },
    },
  },
});

/* 27.1.0 button events */

// Effects

async function getComponentInstanceNameClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  await getComponentInstanceName(project, sequence);
}

async function setComponentInstanceNameClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  const name = (
    document.getElementById("component-createsetinstancenameaction-value") as HTMLInputElement
  )?.value;
  if (!name) {
    log("No instance name value provided", "red");
    return;
  }

  const success = await setComponentInstanceName(project, sequence, name);
  if (success) {
    log(`Successfully set component instance name to "${name}"`);
  } else {
    log(`Failed to set component instance name`, "red");
  }
}

async function getComponentParamInterpolationModeClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  try {
    await getInterpolation(project, sequence);
  } catch (err) {
    log(`Failed to retrieve component interpolation mode: ${err}`, "red");
  }
}

async function createEffectPresetFileClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  log("Please select output directory for the effect preset file");
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const outputFolder = await uxp.storage.localFileSystem.getFolder();
  if (!outputFolder?.nativePath) {
    throw new Error("Selection of output folder failed. Please try again");
  }

  // @ts-expect-error - UXP's declaration requires `args: string[]` rather than `...args: string[]`
  const outputPath = path.join(outputFolder.nativePath, "output.prfpset");
  const success = await createPreset(
    sequence,
    outputPath
  );

  if (success) {
    log(`Successfully created effect preset file at "${outputPath}"`);
  } else {
    log("Failed to create effect preset");
  }
}

// EncoderManager

async function exportSequenceWithAreaClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  const selected = (document.getElementById("export-area") as HTMLSelectElement)?.value;
  if (!selected) {
    log("Please select an export area option from the dropdown", "red");
    return;
  }
  const exportArea = Number.parseInt(selected);
  if (![ppro.Constants?.ExportArea?.FULL, ppro.Constants?.ExportArea?.IN_TO_OUT, ppro.Constants?.ExportArea?.WORK_AREA].includes(exportArea)) {
    log("The specified work area is not a valid option", "red");
    return;
  }

  log("Please select output directory for the encoded file");
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const outputFolder = await uxp.storage.localFileSystem.getFolder();
  if (!outputFolder?.nativePath) {
    throw new Error("Selection of output folder failed. Please try again");
  }

  log("Please select preset file for the encoded file");
  let presetPath;
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const presetFile = await uxp.storage.localFileSystem.getFileForOpening({
    types: ["epr"],
  });
  if (presetFile?.isFile && presetFile.nativePath) {
    presetPath = presetFile.nativePath;
  } else {
    throw new Error("Selection of preset file failed. Please try again");
  }

  try {
    // @ts-expect-error - UXP's declaration requires `args: string[]` rather than `...args: string[]`
    const outputFile = path.join(outputFolder.nativePath, "output");
    const success = await exportSequenceWithArea(
      sequence,
      exportArea,
      outputFile,
      presetPath,
    );

    if (success) {
      log(`Successfully exported the sequence at "${outputFile}.mpg"`);
    } else {
      log("Failed to export the sequence");
    }
  } catch (err) {
    log(`Failed to export the sequence: ${err}`, "red");
  }
}

// Keyframe

async function setMogrtTextParamDetailsClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  await setMogrtTextParamDetails(project, sequence, "Hello, World!", {
    fontName: "ComicSansMS",
    fontSize: 36,
    toggleAllCaps: true,
    toggleFauxBold: true,
    toggleFauxItalic: true,
  });
}

// PluginSupport

async function setSdkEventMessageClicked() {
  const success = await setSDKEventMessage("Sending an event!");
  if (success) {
    log(`Successfully sent a message to the Event Panel!`);
  } else {
    log(`Failed to send an event message`, "red");
  }
}

// Project

function printOpenProjectDetailsClicked() {
  printOpenProjectDetails();
}

// Project Panel

async function createDetachProxyActionClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const result = await detachProxiesFromClipProjectItems(project);
  if (result) {
    log("Successfully removed all proxies from the selected ClipProjectItems")
  } else {
    log("Failed to remove all proxies", "red");
  }
}

async function checkClipIsStillClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  await checkIfSelectedProjectItemsAreStills(project);
}

async function printSelectedAudioChannelCountClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  await printSelectedAudioChannelCount(project);
}

async function printSelectedAudioChannelTypeClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  await printSelectedAudioChannelType(project);
}

async function printSelectedVideoFrameRectClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  await printSelectedVideoFrameRect(project);
}

async function createAdjustmentLayerClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const result = createAdjustmentLayer(project);
  if (result) {
    log("Successfully created a new adjustment layer project item", "green");
  } else {
    log("Failed to create an adjustment layer project item", "red");
  }
}

async function createColorMatteClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const result = createColorMatte(project);
  if (result) {
    log("Successfully created a new color matte project item", "green");
  } else {
    log("Failed to create a color matte project item", "red");
  }
}

async function createTransparentVideoClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const result = createTransparentVideo(project);
  if (result) {
    log("Successfully created a new transparent video project item", "green");
  } else {
    log("Failed to create a transparent video project item", "red");
  }
}

// Sequence

async function getTrackLockStateClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log("Failed to get project", "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("Failed to get active sequence", "red");
    return;
  }

  try {
    const isLocked = await checkTrackIsLocked(project, sequence);
    log(`The sequence's first video track ${isLocked ? "is" : "is not"} locked`);
  } catch (err) {
    log(`Failed to lock track: ${err}`, "red");
  }
}

async function setTrackLockStateClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log("Failed to get project", "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("Failed to get active sequence", "red");
    return;
  }

  const success = await toggleTrackLocked(project, sequence);
  if (success) {
    log("Successfully toggled the sequence's first video track lock");
  } else {
    log("Failed to lock track", "red");
  }
}

async function getCaptionTrackDetailsClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log("Failed to get project", "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("Failed to get active sequence", "red");
    return;
  }

  try {
    await getCaptionTrackDetails(sequence);
  } catch (err) {
    log(`Failed to read caption track item details: ${err}`, "red");
  }
}

async function setClipSpeedClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log("Failed to get project", "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("Failed to get active sequence", "red");
    return;
  }

  const success = await changeSelectedTrackItemSpeed(project, sequence);
  if (success) {
    log("Successfully set all selected clips speed to 2x");
  } else {
    log("Failed to set selected clip speed", "red");
  }
}

async function getTrackTargetStateClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log("Failed to get project", "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("Failed to get active sequence", "red");
    return;
  }

  try {
    const isTargeted = await checkTrackIsTargeted(sequence);
    log(`The sequence's first video track ${isTargeted ? "is" : "is not"} targeted`);
  } catch (err) {
    log(`Failed to get target state: ${err}`, "red");
  }
}

async function setTrackTargetStateClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log("Failed to get project", "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("Failed to get active sequence", "red");
    return;
  }

  const success = await toggleTrackTargeted(project, sequence);
  if (success) {
    log("Successfully toggled the sequence's first video track as targeted");
  } else {
    log("Failed to target track", "red");
  }
}

// SequenceEditor

async function razorAllTracksClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const result = await razorAllTracksAtSelection(project);
  if (result) {
    log("Successfully razored all audio/video tracks at the selected track item's midpoint")
  } else {
    log("Failed to razor the selected track item and tracks", "red");
  }
}

async function razorVideoTracksClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const result = await razorVideoTracksAtSelection(project);
  if (result) {
    log("Successfully razored all video tracks at the selected track item's midpoint")
  } else {
    log("Failed to razor the selected track item and tracks", "red");
  }
}

// WorkspacesManager

async function setWorkspaceClicked() {
  const selected = (document.getElementById("workspaces") as HTMLSelectElement)?.value;

  if (!selected) {
    log("Please select a workspace to load");
    return;
  }

  const success = await setWorkspace(selected);
  if (success) {
    log(`Switched to workspace "${selected}"`);
  } else {
    log("Failed to switch workspaces", "red");
  }
}

/* 27.0.0 button events */

// Keyframe

async function printMogrtCommentParamDetailsClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  await printMogrtCommentParamDetails(project, sequence);
}

async function printMogrtTextParamDetailsClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  await printMogrtTextParamDetails(project, sequence);
}

// Time Utilities

async function logActiveSequenceTimecodeClicked() {
  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  await logActiveSequenceTimecode(sequence);
}

async function logTimecodeAsTickTimeClicked() {
  const timecode = (
    document.getElementById("ticktime-timecodetotime-value") as HTMLInputElement
  )?.value;
  if (!timecode) {
    log("No timecode provided", "red");
    return;
  }

  const project = await ppro.Project.getActiveProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  await logTimecodeAsTickTime(sequence, timecode);
}

// UXP Host

function logFullHostNameAndVersionClicked() {
  logFullHostNameAndVersion();
}

/* 26.5.0 button events */

// C2PAService

function getC2paManifestClicked() {
  const filePath = (document.getElementById("c2pa-service-get-manifest-path") as HTMLInputElement)?.value;
  if (!filePath) {
    log("No file path provided", "red");
    return;
  }

  try {
    getManifestForFile(filePath);
  } catch (error) {
    log(`Error getting C2PA manifest for file: ${error}`, "red");
  }
}

// MediaManager

async function purgeMediaCacheClicked() {
  const success = await purgeMediaCache();
  if (success) {
    log("Successfully purged media cache");
  } else {
    log("Failed to purge media cache", "red");
  }
}

// Transcript

async function transcribeClipProjectItemClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  transcribeClipProjectItem(project);
}

// UXP Host

async function logHostApplicationPathClicked() {
  logHostApplicationPath();
}

async function logHostBackgroundColorClicked() {
  await logHostBackgroundColor();
}

// WorkAreaUtils

async function getWorkAreaInPointClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  const workAreaInPoint = getWorkAreaInPoint(sequence);
  log(`Sequence work area in point: ${workAreaInPoint.seconds} seconds`);
}

async function getWorkAreaOutPointClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  const workAreaOutPoint = getWorkAreaOutPoint(sequence);
  log(`Sequence work area out point: ${workAreaOutPoint.seconds} seconds`);
}

async function setWorkAreaInPointClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  setWorkAreaInPoint(sequence);
}

async function setWorkAreaOutPointClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  setWorkAreaOutPoint(sequence);
}

async function setWorkAreaInOutPointsClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  setWorkAreaInOutPoints(sequence);
}

/* 26.3.0 button events */

async function setAudioTrackNameClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  const audioTrack = await sequence.getAudioTrack(0);
  if (!audioTrack) {
    log(`Failed to get or find audio track`, "red");
    return;
  }

  const success = await renameTrack(project, audioTrack, "Audio");
  if (success) {
    log(`Successfully renamed audio track to "${audioTrack.name}"`);
  } else {
    log(`Failed to rename audio track`, "red");
  }
}

async function setCaptionTrackNameClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  const captionTrack = await sequence.getCaptionTrack(0);
  if (!captionTrack) {
    log(`Failed to get or find caption track`, "red");
    return;
  }

  const success = await renameTrack(project, captionTrack, "Caption");
  if (success) {
    log(`Successfully renamed caption track to "${captionTrack.name}"`);
  } else {
    log(`Failed to rename caption track`, "red");
  }
}

async function setVideoTrackNameClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  const videoTrack = await sequence.getVideoTrack(0);
  if (!videoTrack) {
    log(`Failed to get or find video track`, "red");
    return;
  }

  const success = await renameTrack(project, videoTrack, "Video");
  if (success) {
    log(`Successfully renamed video track to "${videoTrack.name}"`);
  } else {
    log(`Failed to rename video track`, "red");
  }
}

async function hasObjectMaskClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  const sequenceHasObjectMask = ppro.ObjectMaskUtils.hasObjectMask(sequence);
  log(`Sequence ${sequence.name} ${sequenceHasObjectMask ? "has" : "does not have"} an object mask`);

  const hasObjectMask = ppro.ObjectMaskUtils.hasObjectMask(project);
  log(`Project ${project.name} ${hasObjectMask ? "has" : "does not have"} an object mask`);
}

async function createSequenceWithPresetPathClicked() {
  const project = await getProject();
  if (!project) {
    log("Failed to get project", "red");
    return;
  }

  const presetPath = (document.getElementById("sequence-preset-path") as HTMLInputElement)?.value;
  if (!presetPath) {
    log("No preset path provided", "red");
    return;
  }

  try {
    const sequence = await project.createSequenceWithPresetPath("Test Sequence", presetPath);

    if (sequence) {
      log(`Successfully created sequence "${sequence.name}" with preset path`);
    } else {
      log("Failed to create sequence with preset path", "red");
    }
  } catch (error) {
    log(`Error creating sequence with preset path: ${error}`, "red");
  }
}

async function exportAAFClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  log("Please select output directory for the AAF export");
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const outputFolder = await uxp.storage.localFileSystem.getFolder();
  if (!outputFolder?.nativePath) {
    log("Selection of output folder failed. Please try again", "red");
    return;
  }

  const outputFilePath = `${outputFolder.nativePath}/${sequence.name}.aaf`;
  const success = await exportAAF(sequence, outputFilePath);
  if (success) {
    log(`Successfully exported AAF to ${outputFilePath}`);
  } else {
    log(`Failed to export AAF`, "red");
  }
}

async function createSubClipsFromSelectionClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  try {
    const subClips = await createSubClips(project);
    if (subClips.length > 0) {
      log(`Successfully created sub clip(s): "${subClips.map(subClip => subClip.name).join(', ')}"`);
    }
  } catch (error) {
    log(`Error creating sub clip: ${error}`, "red");
  }
}

async function setSourceMonitorPositionClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const success = await setSourceMonitorPosition(ppro.TickTime.TIME_ZERO);
  if (success) {
    log(`Successfully set source monitor position to 0 seconds`);
  } else {
    log(`Failed to set source monitor position. Make sure to open a project item in the source monitor first.`, "red");
  }
}

async function querySupportedLanguagesClicked() {
  const languages = ppro.Transcript.querySupportedLanguages();
  if (languages.length === 0) {
    log("No supported languages found.", "red");
    return;
  }

  for (const language of languages) {
    let logLine = `Language: ${language.displayString}, code: ${language.languageCode}`;
    if (language.locale) {
      logLine += `, locale: ${language.locale}`;
    }

    log(logLine);
  }
}

async function hasTranscriptClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  await hasTranscript(project);
}

async function showGuidForAllMarkersClicked() {
  const project = await getProject();
  if (!project) {
    log(`Failed to get project`, "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`Failed to get active sequence`, "red");
    return;
  }

  const markers = await ppro.Markers.getMarkers(sequence);
  if (!markers) {
    log(`Failed to get markers`, "red");
    return;
  }

  for (const marker of markers.getMarkers()) {
    log(`Marker "${marker.getName()}" has the guid "${marker.guid.toString()}"`);
  }
}

//project button events
async function openProjectClicked() {
  const project = await openProject();
  if (project) {
    log(`Project "${project.name} opened successfully`);
  } else {
    log(`Failed to open the project`, "red");
  }
}

async function getActiveProjectClicked() {
  const activeProject = await getActiveProject();
  if (activeProject) {
    log(`Active project is "${activeProject.name}"`);
  } else {
    log(`Failed to find active project`, "red");
  }
}

async function getActiveSequenceClicked() {
  const project = await getProject();
  if (!project) return;

  const activeSequence = await getActiveSequence(project);
  if (activeSequence) {
    log(`Active sequence is "${activeSequence.name}"`);
  } else {
    log(`Failed to find active sequence`, "red");
  }
}

async function getProjectFromIdClicked() {
  const baseProject = await getProject();
  if (!baseProject) return;
  const projectId = baseProject.guid;

  const project = await getProjectFromId(projectId);
  if (project) {
    log(`Project is "${project.name}" for the projectid: ${projectId}`);
  } else {
    log(`Failed to find the project for the id ${projectId}`, "red");
  }
}

async function getInsertionBinClicked() {
  const project = await getProject();
  if (!project) return;

  const folder = await getInsertionBin(project);
  if (folder) {
    log(`Folder name is "${folder.name}"`);
  } else {
    log(`No folder found`, "red");
  }
}

async function getAllSequencesClicked() {
  const project = await getProject();
  if (!project) return;

  const sequences: Array<Sequence> = (await getAllSequences(project)) ?? [];
  if (sequences.length === 0) {
    log("No sequences found.", "red");
  } else {
    log("Sequences are: ");
    sequences.forEach((sequence, index) => {
      log(`${index + 1}. Sequence ${sequence.name}`);
    });
  }
}

async function openSequenceClicked() {
  const project = await getProject();
  if (!project) return;

  const sequences = (await getAllSequences(project)) ?? [];
  if (sequences.length === 0) {
    log("No sequences found.", "red");
    return;
  }
  if (sequences.length === 1) {
    log(
      `Please have at least 2 sequences for this project ${project.name}.`,
      "orange"
    );
    return;
  }
  const activeSequence: Sequence | undefined = await getActiveSequence(project);
  if (!activeSequence) {
    log(`Failed to find active sequence`, "red");
    return;
  }

  const proposedSequence: Sequence | undefined = sequences.find(
    (seq: Sequence) => seq.name != activeSequence.name
  );

  if (!proposedSequence) {
    log(`Failed to find the proposed sequence`, "red");
    return;
  }

  log(`Trying to open sequence ${proposedSequence.name}`);

  const success = await openSequence(project, proposedSequence);
  if (!success) {
    log(`Open sequence ${proposedSequence.name} failed`, "red");
    return;
  }

  const newActiveSequence = await getActiveSequence(project);
  log(
    newActiveSequence && proposedSequence.name === newActiveSequence.name
      ? `Sequence ${newActiveSequence.name} opened`
      : `Failed to open ${newActiveSequence?.name ?? proposedSequence.name}`
  );
}

//Can also be used to unpause by passing false.
async function pauseGrowingClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await pauseGrowing(true, project);
  log(
    success
      ? `Stopped the project file (${project.name}) from growing further to prevent it from becoming too large, and switched to a new file.`
      : `Failed to pause file growing for project ${project.name}`
  );
}

async function saveProjectClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await saveProject(project);
  log(
    success
      ? `Project ${project.name} successfully`
      : `Failed to save project ${project.name}`
  );
}

async function saveAsProjectClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await saveAsProject(project);
  log(
    success
      ? `Project ${project.name} saved as successfully`
      : `Failed to do save as project ${project.name}`
  );
}

async function getSupportedGraphicsWhiteLuminancesClicked() {
  const project = await getProject();
  if (!project) return;

  const supportedColors = await getSupportedGraphicsWhiteLuminances(project);
  if (!supportedColors || supportedColors.length === 0) {
    log("No supported colors found.", "red");
    return;
  }

  supportedColors.forEach((color, index) => {
    log(`${index + 1}. Color: ${color}`);
  });
}

async function getCurrentGraphicsWhiteLuminanceClicked() {
  const project = await getProject();
  if (!project) return;

  const color = await getCurrentGraphicsWhiteLuminance(project);
  log(
    color
      ? `Current white luminance value: ${color}`
      : "No white luminance value found"
  );
}

async function closeProjectClicked() {
  const project = await getProject();
  if (!project) return;

  const projName = project.name;
  await closeProject(project);
  log(`Project "${projName}" is closed.`);
}

async function closeSequenceClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`No active sequence found`, "red");
    return;
  }

  const success = await closeSequence(project, sequence);
  log(success ? `Successfully closed sequence "${sequence.name}"` : "Failed to close sequence");
}

async function isProjectFileClicked() {
  const project = await getProject();
  if (!project) return;

  const projectPath = project.path;
  if (!projectPath) {
    log("No project file path available", "red");
    return;
  }

  const isProject = await isProjectFile(projectPath);
  log(`"${projectPath}" ${isProject ? "is" : "is not"} a valid Premiere project file`);
}

//sequence button events
async function getSequenceSettingsClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`No sequences found`);
    return;
  }

  const sequenceVideoSettingsInfo = await getVideoSettingsInfo(sequence);
  for (const info of sequenceVideoSettingsInfo) {
    log(info);
  }
}

async function setSequenceSettingsClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`No sequences found`);
    return;
  }
  const success = await setSequenceSettings(project, sequence);
  log(
    success
      ? `Sequence ${sequence.name} pixel aspect ratio changed to Square; video frame rate changed to 32.987 fps.`
      : `Failed to set pixel asepct ratio of ${sequence.name}`
  );
}

async function setSequenceInOutPointClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log(`No sequences found`);
    return;
  }
  const success = await setSequenceInOutPoint(project, sequence);
  log(
    success
      ? `Sequence ${sequence.name} in out point set successfully`
      : `Failed to set in out point for ${sequence.name}`
  );
}

async function getSequenceClicked() {
  const project = await getProject();
  if (!project) return;

  //Finding the last sequence id
  let sequenceGuid: Guid | undefined;
  const sequences = (await getAllSequences(project)) ?? [];
  sequences.forEach((sequence: Sequence) => {
    sequenceGuid = sequence.guid;
  });

  if (!sequenceGuid) {
    log(`No sequences found`);
    return;
  }

  log(`Trying to get sequence from sequence id ${sequenceGuid.toString()}`);

  const sequence = await getSequence(project, sequenceGuid);
  log(
    sequence
      ? `Sequence ${sequence.name} found`
      : `No sequence found for id ${sequenceGuid.toString()}`
  );
}

async function setActiveSequenceClicked() {
  const project = await getProject();
  if (!project) return;

  //Finding the last sequence id
  let proposedSequence: Sequence | undefined;
  const sequences = (await getAllSequences(project)) ?? [];
  sequences.forEach((sequence) => {
    proposedSequence = sequence;
  });

  if (!proposedSequence) {
    log(`No sequences found to set active sequence`);
    return;
  }

  log(
    `Trying to set active sequence from last sequence ${proposedSequence.name}`
  );

  const success = await setActiveSequence(project, proposedSequence);
  log(
    success
      ? `Set active sequence to "${proposedSequence.name}" (last sequence found)`
      : `Error setting active sequence for id ${proposedSequence.name}`
  );
}

async function createSequenceClicked() {
  const project = await getProject();
  if (!project) return;

  const sequenceName = `Sequence-${new Date().toLocaleString()}`;
  const sequence = await createSequence(project, sequenceName);
  log(
    sequence
      ? `Sequence ${sequence.name} created successfully`
      : `Error creating sequence`
  );
}

async function createSequenceFromMediaClicked() {
  const project = await getProject();
  if (!project) return;

  const sequenceName = `Sequence-${new Date().toLocaleString()}`;
  const sequence = await createSequenceFromMedia(project, sequenceName);
  log(
    sequence
      ? `Sequence ${sequence.name} created successfully`
      : `Error creating sequence`
  );
}

async function getCaptionTrackCountClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await project.getActiveSequence();
  const captionTrackCount = await getCaptionTrackCount(sequence);
  log(
    captionTrackCount != null && captionTrackCount > 0
      ? `Number of caption tracks found: ${captionTrackCount}`
      : `No caption tracks found`
  );
}

async function getVideoTrackClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await project.getActiveSequence();
  const videoTrack = await getVideoTrack(sequence, 0);
  log(
    videoTrack
      ? `First video track found: "${videoTrack.name}"`
      : `No video track found`
  );
}

async function getSequenceSelectionClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await project.getActiveSequence();
  const trackItemSelection = await getSequenceSelection(sequence);
  if (!trackItemSelection) {
    log("No sequence selection found", "red");
    return;
  }
  const trackItems = await trackItemSelection.getTrackItems();
  if (!trackItems.length) {
    log("No track items selected", "red");
    return;
  }
  log(`Selected TrackItems:\n`);
  trackItems.forEach(
    async (item: VideoClipTrackItem | AudioClipTrackItem, index) => {
      const name = await item.getName();
      log(`    ${index + 1}: ${name}\n`);
    }
  );
}

async function setSequenceSelectionClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await project.getActiveSequence();
  const success = await setSequenceSelection(sequence);
  log(
    success
      ? `Successfully set the selection for sequence ${sequence.name}`
      : `Could not set selection for sequence ${sequence.name}`
  );
}

async function createSubsequenceClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await project.getActiveSequence();
  const newSequence = await createSubsequence(sequence);
  log(
    newSequence
      ? `Sub sequence created with ${newSequence.name}`
      : `Could not create sub sequence`
  );
}

async function overwriteItemClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await overwriteTrackItem(project);
  log(
    success
      ? "New trackItem overwrote item at V2/A2 of active sequence"
      : "Failed to overwrite trackItem in active sequence"
  );
}

async function insertItemClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await insertTrackItem(project);
  log(
    success
      ? "New trackItem is inserted at V2/A2 of active sequence"
      : "Failed to insert trackItem in active sequence"
  );
}

async function insertMogrtClicked() {
  const project = await getProject();
  if (!project) return;
  let mogrtPath;
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const file = await uxp.storage.localFileSystem.getFileForOpening({
    types: ["mogrt"],
  });
  if (file?.isFile && file.nativePath) {
    mogrtPath = file.nativePath;
  } else {
    log("Selection of file failed. Please try again");
    return;
  }
  const success = await insertMogrt(project, mogrtPath);
  log(
    success
      ? "New mogrt item inserted at V2/A2 of active sequence"
      : "Failed to insert trackItem in active sequence"
  );
}

async function cloneSelectedItemClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await cloneSelectedTrackItem(project);
  log(
    success
      ? "Selected trackItem is cloned at track of active sequence"
      : "Failed to clone the trackItem in active sequence"
  );
}

async function removeSelectedItemClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await removeSelectedTrackItems(project);
  log(
    success
      ? "Selected trackItems are removed at active sequence"
      : "Failed to remove selected trackItems at active sequence"
  );
}

async function trimSelectedItemClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await getActiveSequence(project);
  if (!sequence) return;

  const success = await trimSelectedItem(project, sequence);
  log(
    success
      ? "First selected trackItem is trimmed and shortened by 1s"
      : "Failed to trim selected trackItem at active sequence"
  );
}

async function trimHandlesClicked() {
  let success;
  const project = await getProject();
  if (!project) return;

  const sequence = await getActiveSequence(project);
  if (!sequence) return;

  const selection = await sequence.getSelection();
  const items: Array<VideoClipTrackItem | AudioClipTrackItem> =
    await selection.getTrackItems();

  const inPointOffset = -20;
  const outPointOffset = -20;
  if (items.length > 0) {
    const trackItemToChange = items[0];
    success = await addHandlesToTrackItem(
      project,
      sequence,
      trackItemToChange,
      inPointOffset,
      outPointOffset
    );
  } else {
    log("No trackItem selected.", "red");
    throw new Error("no trackItem is selected at sequence");
  }

  if (success) {
    log(
      `First trackItem handles were changed by ${inPointOffset} frame(s) at head and ${outPointOffset} frame(s) at the tail.`
    );
  } else {
    log("Failed to trim first selected trackItem.", "red");
  }
}

async function renameFirstSelectedTrackItemClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await getActiveSequence(project);
  if (!sequence) {
    log("No sequences found");
    return;
  }
  const success = await renameFirstSelectedTrackItem(project, sequence);
  log(
    success
      ? "Successfully renamed first selected trackItem to TrackItem 1"
      : "Failed to rename trackItem"
  );
}

async function getVideoFrameRateClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("No active sequence found", "red");
    return;
  }

  const frameRate = await getVideoFrameRate(sequence);
  if (frameRate) {
    log(`Video frame rate: ${frameRate}`);
  } else {
    log("Failed to get video frame rate", "red");
  }
}

async function setVideoFrameRateClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("No active sequence found", "red");
    return;
  }

  const frameRate = 23.976;

  const success = await setVideoFrameRate(project, sequence, frameRate);
  log(success ? `Successfully set video frame rate to ${frameRate}` : "Failed to set video frame rate");
}

//marker button events
async function createMarkerCommentClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await createMarkerComment(project);
  log(
    success ? "Add comment marker successful" : "Failed to add comment marker"
  );
}

async function createMarkerChapterClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await createMarkerChapter(project);
  log(
    success ? "Add chapter marker successful" : "Failed to add chapter marker"
  );
}

async function createMarkerWeblinkClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await createMarkerWeblink(project);
  log(
    success ? "Add weblink marker successful" : "Failed to add weblink marker"
  );
}

async function createMarkerFlashCuePointClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await createMarkerFlashCuePoint(project);
  log(
    success
      ? "Add flash cue point marker successful"
      : "Failed to add flash cue point marker"
  );
}

async function moveMarkerClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await moveMarker(project);
  log(success ? "Move marker successful" : "Failed to move marker");
}

async function removeMarkerClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await removeMarker(project);
  log(success ? "Remove marker successful" : "Failed to remove marker");
}

async function getSequenceMarkerInfoClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("No sequences found");
    return;
  }

  const sequenceMarkerInfos = await getSequenceMarkerInfo(sequence);
  if (sequenceMarkerInfos.length == 0) {
    log("No sequence markers found");
    return;
  }
  for (const [index, markerInfo] of sequenceMarkerInfos.entries()) {
    log(`${index + 1}.`);
    log(`Marker Name: ${markerInfo.name}`);
    if (markerInfo.guid) {
      log(`Marker Guid: ${markerInfo.guid.toString()}`);
    }
    log(`Marker Type: ${markerInfo.type}`);
    log(
      `Marker Color: RGBA(${markerInfo.color.red}, ${markerInfo.color.green}, ${markerInfo.color.blue}, ${markerInfo.color.alpha})`
    );
    log(`Marker Color Index: ${markerInfo.colorIndex}`);
  }
}

async function setFirstSequenceMarkerColorClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("No sequences found");
    return;
  }

  const success = await setFirstSequenceMarkerColor(project, sequence);
  log(
    success
      ? "Set color of first sequence marker to BLUE successfully"
      : "Failed to set color of first sequence marker to BLUE"
  );
}

// Project panel button events
async function getProjectItemsClicked() {
  const project = await getProject();
  if (!project) return;

  const projectItems: Array<ProjectItem> = await getProjectItems(project);
  if (!projectItems.length) {
    log("No project items found", "red");
    return;
  }
  log("Project Item read is successful");
  projectItems.forEach((item, index) => {
    log(`   ${index + 1}: ${item.name}`);
  });
}

async function getSelectedProjectItemsClicked() {
  const project = await getProject();
  if (!project) return;

  const projectItems: Array<ProjectItem> = await getSelectedProjectItems(
    project
  );
  if (!projectItems.length) {
    log("No project items found", "red");
    return;
  }
  log("Project Item read is successful");
  projectItems.forEach((item, index) => {
    log(`   ${index + 1}: ${item.name}`);
  });
}

/**
 * Gets the proxy info for all project items.
 */
async function getProjectItemsProxyInfoClicked() {
  const project = await getProject();
  if (!project) return;

  const projectItems: Array<ProjectItem> = await getProjectItems(project);
  if (!projectItems.length) {
    log("No project items found", "red");
    return;
  }

  await Promise.all(projectItems.map(async (item) => {
    const clipItem = ppro.ClipProjectItem.cast(item);

    if (clipItem) {
      const proxyPath = await clipItem.getProxyPath();
      const hasProxy = await clipItem.hasProxy();
      const canProxy = await clipItem.canProxy();
      log(`${item.name}: Has Proxy: ${hasProxy}, Can Proxy: ${canProxy}, Proxy Path: "${proxyPath}"`);
    }
  }));
}

async function getMediaFilePathClicked() {
  const project = await getProject();
  if (!project) return;

  const path = await getMediaFilePath(project);
  if (path == null) {
    log("No media project item available for getting path");
  } else {
    log(`Path of project item is ${path}`);
  }
}

async function getFirstProjectItemIdClicked() {
  const project = await getProject();
  if (!project) return;

  const firstItemId = await getFirstProjectItemId(project);
  log(`Id of first project item is ${firstItemId}`);
}

async function getFirstProjectItemTypeClicked() {
  const project = await getProject();
  if (!project) return;

  const firstItemType = await getFirstProjectItemType(project);
  log(`Type of first project item is ${firstItemType}`);
}

async function getFirstProjectItemColorLabelClicked() {
  const project = await getProject();
  if (!project) return;

  const firstItemColorLabel = await getFirstProjectItemColorLabel(project);
  log(`Color label of first project item is ${firstItemColorLabel}`);
}

async function setFirstProjectItemColorLabelClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await setFirstProjectItemColorLabel(project);
  log(
    success
      ? "Set color label of first project item to MAGENTA successfully"
      : "Failed to set color label of first project item to MAGENTA"
  );
}

async function getOriginatingProjectPathClicked() {
  const project = await getProject();
  if (!project) return;

  const originatingPath = await getOriginatingProjectPath(project);
  if (originatingPath !== null) {
    log(`Originating project path: ${originatingPath}`);
  }
}

async function createBinClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await createBin(project);
  if (!success) {
    log("Failed to create Bin", "red");
    return;
  }
  log("Successfully created a new bin");
}

async function createSmartBinClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await createSmartBin(project);
  if (!success) {
    log("Failed to create smart Bin", "red");
    return;
  }
  log("Successfully created a new smart bin");
}

async function renameBinClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await renameBin(project);
  if (!success) {
    log("Failed to rename Bin", "red");
    return;
  }
  log("Successfully renamed the bin");
}

async function removeItemClicked() {
  const project = await getProject();
  if (!project) return;

  await removeItem(project);
}

async function moveItemClicked() {
  const project = await getProject();
  if (!project) return;

  await moveItem(project);
}

async function setInPointClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await setInPoint(project);
  if (!success) {
    log("Failed to set In Point", "red");
    return;
  }
  log("Successfully set In Point");
}

async function setOutPointClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await setOutPoint(project);
  if (!success) {
    log("Failed to set Out Point", "red");
    return;
  }
  log("Successfully set Out Point");
}

async function setInOutPointClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await setInOutPoint(project);
  if (!success) {
    log("Failed to set In Out Points", "red");
    return;
  }
  log("Successfully set In Out points");
}

async function clearInOutPointClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await clearInOutPoint(project);
  if (!success) {
    log("Failed to clear In Out Points", "red");
    return;
  }
  log("Successfully cleared In Out points");
}
async function setScaleToFrameSizeClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await setScaleToFrameSize(project);
  if (!success) {
    log("Failed to set scale to frame size", "red");
    return;
  }
  log("Successfully set scale to frame size");
}

async function refreshMediaClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await refreshMedia(project);
  if (!success) {
    log("Failed to refresh media", "red");
    return;
  }
  log("Successfully refreshed media");
}

async function setFootageInterpretationClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await setFootageInterpretation(project);
  if (!success) {
    log("Failed to set footage interpretation", "red");
    return;
  }
  log("Successfully set footage interpretation");
}

async function attachProxyClicked() {
  const project = await getProject();
  if (!project) return;

  let proxyFile;
  log("Please select media file to attach as proxy");
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const file = await uxp.storage.localFileSystem.getFileForOpening();
  if (file?.isFile && file.nativePath) {
    proxyFile = file.nativePath;
  } else {
    log("Selection of proxy file failed. Please try again");
    return;
  }

  const success = await attachProxy(project, proxyFile);
  log(
    success
      ? "Successfully attached new proxy to projectItem"
      : "Failed to attach proxy"
  );
}

async function changePathClicked() {
  const project = await getProject();
  if (!project) return;

  let mediaFile;
  log("Please select media file for the change of media file path");
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const file = await uxp.storage.localFileSystem.getFileForOpening();
  if (file?.isFile && file.nativePath) {
    mediaFile = file.nativePath;
  } else {
    log("Selection of new media file failed. Please try again");
    return;
  }

  const success = await changeMediaFilePath(project, mediaFile);
  log(
    success
      ? "Successfully changed media file path"
      : "Failed to change media file path of projectItem"
  );
}

async function getProjectViewIdsClicked() {
  const viewIds: Array<Guid> = await getProjectViewIds();
  if (viewIds.length == 0) {
    log("No project view available for getting ids", "red");
    return;
  }
  viewIds.forEach((viewGuid, index) => {
    log(`    ${index + 1}: ${viewGuid.toString()}`);
  });
}

async function getProjectFromViewIdClicked() {
  // get project from first view id found
  const viewIds: Array<Guid> = await getProjectViewIds();
  if (viewIds.length == 0) {
    log("No project view found for getting project", "red");
    return;
  }
  const projectViewId = viewIds[0];
  const project = await getProjectFromViewId(projectViewId);
  if (project) {
    log(
      `Project is "${project.name}" for the project view id: ${projectViewId}`
    );
  } else {
    log(`Failed to find the project for the id ${projectViewId}`, "red");
  }
}

async function getSelectionFromViewIdClicked() {
  // get selected projectItems from first view id found
  const viewIds: Array<Guid> = await getProjectViewIds();
  if (viewIds.length == 0) {
    log("No project view found.", "red");
    return;
  }
  const projectViewId = viewIds[0];
  const selectedItems: Array<ProjectItem> =
    await getSelectedProjectItemsFromViewId(projectViewId);
  if (selectedItems.length == 0) {
    log(`No item is selected for project view with id ${projectViewId}`);
    return;
  }
  selectedItems.forEach((item, index) => {
    log(`   ${index + 1}: ${item.name}`);
  });
}

async function renameFirstSelectedProjectItemClicked() {
  const project = await getActiveProject();
  if (!project) {
    return;
  }
  const success = await renameFirstSelectedProjectItem(project);
  log(
    success
      ? "renamed first selected projectItem to Item 1"
      : "failed to rename projectItem"
  );
}

async function checkIsDoneAnalyzingForVideoEffectsClicked() {
  const project = await getProject();
  if (!project) {
    log("No project found", "red");
    return;
  }

  const sequence = await getActiveSequence(project);
  if (!sequence) {
    log("No sequence found", "red");
    return;
  }

  const isDone = await checkIsDoneAnalyzingForVideoEffects(sequence);
  log(`Sequence ${sequence.name} is ${isDone ? "done" : "not done"} analyzing for video effects`);
}

async function printSelectedProjectItemComponentChainsClicked() {
  const project = await getProject();
  if (!project) {
    log("No project found", "red");
    return;
  }
  await printSelectedProjectItemComponentChains(project);
}

async function getMediaInfoClicked() {
  const project = await getActiveProject();
  if (!project) {
    return;
  }
  const mediaInfo = await getMediaInfo(project);
  if (mediaInfo) {
    log(`ClipProjectItem Name: ${mediaInfo.name}`);
    log(`     Media Start: ${mediaInfo.start}`);
    log(`     Media Duration: ${mediaInfo.duration}`);
  } else {
    log(`Failed to gather Media Info`);
  }
}

async function setMediaStartClicked() {
  const project = await getActiveProject();
  if (!project) {
    return;
  }
  const success = await setMediaStart(project);
  log(
    success
      ? "Successfully set media start to 1 second"
      : "Failed to set media start"
  );
}

//metadata button events
async function getProjectMetadataClicked() {
  const project = await getProject();
  if (!project) return;

  const metadata = await getProjectMetadata(project);
  if (metadata) {
    try {
      await navigator.clipboard.writeText(metadata);
      log(`Project metadata copied to clipboard`);
    } catch {
      log("Failed to copy Project metadata to clipboard", "red");
    }
  } else {
    log("Failed to read Project metadata", "red");
  }
}

async function getXMPMetadataClicked() {
  const project = await getProject();
  if (!project) return;

  const metadata = await getXMPMetadata(project);
  if (metadata) {
    try {
      await navigator.clipboard.writeText(metadata);
      log(`XMP Metadata copied to clipboard`);
    } catch {
      log("Failed to copy XMP Metadata to clipboard", "red");
    }
  } else {
    log("Failed to read XMP metadata", "red");
  }
}

async function getProjectColumnsMetadataClicked() {
  const project = await getProject();
  if (!project) return;

  const metadata = await getProjectColumnsMetadata(project);
  if (metadata) {
    try {
      await navigator.clipboard.writeText(metadata);
      log(`Project column metadata copied to clipboard`);
    } catch {
      log("Failed to copy Project column Metadata to clipboard", "red");
    }
  } else {
    log("Failed to read Project column metadata", "red");
  }
}

async function getProjectPanelMetadataClicked() {
  const metadata = await getProjectPanelMetadata();
  if (metadata) {
    try {
      await navigator.clipboard.writeText(metadata);
      log(`Project panel metadata copied to clipboard`);
    } catch {
      log("Failed to copy Project panel metadata to clipboard", "red");
    }
  } else {
    log("Failed to read Project panel metadata", "red");
  }
}

async function setXMPMetadataClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await setXMPMetadata(project);
  log(success ? "Successfully set xmp metadata" : "Failed to set xmp metadata");
}

async function setProjectPanelMetadatClicked() {
  const success = await setProjectPanelMetadata();
  log(
    success
      ? "Successfully set project panel metadata"
      : "Failed to set project panel metadata"
  );
}

async function addPropertiesToMetadataSchemaClicked() {
  const success = await addPropertiesToMetadataSchema();
  log(
    success
      ? "Successfully added properties to metadata schema"
      : "Failed to add properties to metadata schema"
  );
}

async function setProjectMetadataClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await setProjectMetadata(project);
  log(
    success
      ? "Successfully set project metadata"
      : "Failed to set project metadata"
  );
}

//source monitor button events
async function openFilePathClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await openFilePath();
  log(
    success
      ? "Successfully opened selected file at source monitor"
      : "Failed to send the projectItems at selected file to source monitor"
  );
}

async function openProjectItemClicked() {
  const selected = (document.getElementById("project-items") as HTMLInputElement)
    ?.value;

  if (!selected) {
    log("Please select a projectItem to open");
  } else {
    const success = await openProjectItem(selected);
    if (success) {
      log(`Opened ${selected} at source monitor successfully`);
    } else {
      log(`Failed to open ${selected} at source monitor`);
    }
  }
}

async function playClicked() {
  //  check if there is a active projectItem opened at source monitor
  const item = await getProjectItemAtSourceMonitor();
  if (!item) {
    log("No projectItem opened in source monitor");
    return;
  }
  const success = await play();
  log(
    success
      ? "Successfully played current projectItem at source monitor"
      : "Failed to play at source monitor"
  );
}

async function getPositionClicked() {
  //  check if there is a active projectItem opened at source monitor
  const item = await getProjectItemAtSourceMonitor();
  if (!item) {
    log("No projectItem opened in source monitor");
    return;
  }
  const time = await getPosition();
  if (time) {
    log(`Current time of source monitor in seconds is ${time.seconds}`);
  } else {
    log(`Failed to get current time of source monitor`, "red");
  }
}

async function closeClipClicked() {
  //  check if there is a active projectItem opened at source monitor
  const item = await getProjectItemAtSourceMonitor();
  if (!item) {
    log("No projectItem opened in source monitor");
    return;
  }
  const success = await closeClip();
  log(
    success
      ? "Successfully closed clip in source monitor"
      : "Failed to close clip"
  );
}

async function closeAllClipsClicked() {
  //  check if there is a active projectItem opened at source monitor
  const item = await getProjectItemAtSourceMonitor();
  if (!item) {
    log("No projectItem opened in source monitor");
    return;
  }
  const success = await closeAllClips();
  log(
    success
      ? "Successfully closed all clips in source monitor"
      : "Failed to close all clips"
  );
}

async function setValueClicked() {
  const success = await setValue();
  log(success ? "Successfully set the value" : "Failed to set the value");
}
async function getStartValueClicked() {
  const startValue = await getStartValue();
  if (startValue == null) {
    log("Failed to get the start value", "red");
    return;
  }

  if (isKeyframe(startValue) || isPointKeyframe(startValue)) {
    log(`start value: "${startValue.value.value}"`);
  } else if (isColor(startValue)) {
    log(`start value: rgba(${startValue.red}, ${startValue.green}, ${startValue.blue}, ${startValue.alpha})`)
  } else if (isMogrtComment(startValue) || isMogrtText(startValue)) {
    log(`start value: "${startValue.getText()}"`)
  } else {
    log(`Unknown start value type: ${startValue}`);
  }
}

async function addKeyframeClicked() {
  const startValue = await addKeyframe();
  log(
    startValue
      ? "Successfully added the keyframe"
      : "Failed to add the keyframe"
  );
}

async function getKeyframesClicked() {
  const ticktimes = await getKeyframes();

  if (ticktimes && ticktimes.length > 0) {
    log("keyframes found at following seconds:");
    for (const index in ticktimes) {
      log(`"${ticktimes[index].seconds}"`);
    }
  } else log("Failed to gets all the keyframe or there is no keyframe found");
}

async function getKeyframeClicked() {
  const keyframe = await getKeyframe();
  log(
    keyframe
      ? `keyframe at 0 seconds has value: "${keyframe.value.value}"`
      : "Failed to gets the keyframe at specific time"
  );
}
async function setInterpolationClicked() {
  const success = await setInterpolation();
  log(
    success
      ? "Successfully sets the Interpolation"
      : "Failed to sets the Interpolation"
  );
}
async function getEffectsNameClicked() {
  const effects = await getEffectsName();
  if (effects) {
    log("Followings are the effects list:");
    for (const index in effects) {
      log(effects[index]);
    }
  } else log("Failed to gets all the effect names", "red");
}
async function addEffectsClicked() {
  const project = await getProject();
  if (!project) {
    log("No project found", "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("No active sequence found", "red");
    return;
  }

  const success = await addEffects(project, sequence);
  log(success ? "Successfully added the effect" : "Failed to add the effect");
}
async function addMultipleEffectsClicked() {
  const project = await getProject();
  if (!project) {
    log("No project found", "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("No active sequence found", "red");
    return;
  }

  const success = await addMultipleEffects(project, sequence);
  log(success ? "Successfully added the effects" : "Failed to add the effect");
}

async function removeEffectsClicked() {
  const project = await getProject();
  if (!project) {
    log("No project found", "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("No active sequence found", "red");
    return;
  }

  const success = await removeEffects(project, sequence);
  log(
    success ? "Successfully removed the effect" : "Failed to remove the effect"
  );
}
async function getTransitionNamesClicked() {
  const transitions = await getTransitionNames();
  if (transitions) {
    log("Followings are the transitions list:");
    for (const index in transitions) {
      log(transitions[index]);
    }
  } else {
    log("Failed to gets all the transitions names", "red");
  }
}

async function addTransitionStartClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await addTransitionStart(project);
  log(
    success
      ? "Successfully added transition to the start of trackitem"
      : "Failed to add transition to the start of trackitem"
  );
}

async function addTransitionEndClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await addTransitionEnd(project);
  log(
    success
      ? "Successfully added transition to the end of trackitem"
      : "Failed to add transition to the end of trackitem"
  );
}

async function removeTransitionStartClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await removeTransitionStart(project);
  log(
    success
      ? "Successfully removed transition to the start of trackitem"
      : "Failed to removed transition to the start of trackitem"
  );
}

async function addVocalEnhancerEffectClicked() {
  const project = await getProject();
  if (!project) {
    log("No project found", "red");
    return;
  }

  const sequence = await project.getActiveSequence();
  if (!sequence) {
    log("No active sequence found", "red");
    return;
  }

  const success = await addVocalEnhancerEffect(project, sequence);
  log(
    success
      ? "Successfully add vocal enhancer effect to ptrackitem"
      : "Failed to apply vocal enhancer effefct"
  );
}

async function setOverrideFrameRateClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await setOverrideFrameRate(project);
  if (!success) {
    log("Failed to set override frame rate", "red");
    return;
  }
  log("Successfully set override frame rate");
}

async function setOverridePixelAspectRatioClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await setOverridePixelAspectRatio(project);
  if (!success) {
    log("Failed to set override pixel aspect ratio", "red");
    return;
  }
  log("Successfully set override pixel aspect ratio");
}

//Properties button events
async function getSampleSequencePropertyClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await getActiveSequence(project);
  if (!sequence) {
    log("No active sequence available to check properties");
    return;
  }

  const value = await getSequenceSampleProperty(sequence);
  if (value) {
    log(`Sample Property has value ${value}`);
  }
}

async function setSampleSequencePropertyClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await getActiveSequence(project);
  if (!sequence) {
    log("No active sequence available to set properties");
    return;
  }

  const success = await setSampleSequenceProperty(sequence, project);
  log(
    success
      ? "Successfully added sample property to sequence"
      : "Failed to add sample property to sequence"
  );
}

async function clearSampleSequencePropertyClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await getActiveSequence(project);
  if (!sequence) {
    log("No active sequence available to check properties");
    return;
  }

  const success = await clearSampleSequenceProperty(sequence, project);
  log(
    success
      ? "Successfully removed sample property in sequence"
      : "Failed to remove sample property in sequence"
  );
}

//Settings button events
async function getScratchDiskSettingClicked() {
  const project = await getProject();
  if (!project) return;

  const scratchDiskPath = await getScratchDiskSetting(project);
  log(`Current scratch disk path is ${scratchDiskPath}`);
}

async function setScratchDiskSettingsClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await setScratchDiskSettings(project);
  log(
    success
      ? "Successfully updated scratch disk path to MyDocuments"
      : "Failed to update scratch disk path settings"
  );
}

async function getIngestSettingsClicked() {
  const project = await getProject();
  if (!project) return;

  const enabled = await getIngestEnabled(project);
  log(`IngestEnabled: ${enabled}`);
}

async function setIngestSettingsClicked() {
  const project = await getProject();
  if (!project) return;

  const success = await setIngestEnabled(project);
  log(
    success
      ? "Successfully updated ingest enabled to true"
      : "Failed to update ingest settings"
  );
}

//PRProduction button events
async function getActiveProductionClicked() {
  const activeProduction = getActiveProduction();
  if (activeProduction) {
    log(`Active production retrieved successfully`);
  } else {
    log("No active production found", "red");
  }
}

async function getScratchDiskSettingsClicked() {
  const scratchDiskPath = await getScratchDiskSettings();
  if (scratchDiskPath) {
  	log(`Current Production scratch disk path is ${scratchDiskPath}`);
  } else {
    log("Failed to get production scratch disk settings", "red");
  }
}

//AppPreference button events
async function getPreferenceSettingClicked() {
  const currSetting = await getPreferenceSetting();
  log(`Current Auto Peak Generation Setting is: ${currSetting}`);
}

async function setPreferenceSettingClicked() {
  const success = await setPreferenceSetting();
  log(
    success
      ? "Successfully updated auto peak generation preference"
      : "Failed to update auto peak generation preference"
  );
}

//Export control button events
async function exportSequenceFrameClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await getActiveSequence(project);
  if (!sequence) {
    log("No active sequence available for export.");
    return;
  }
  const success = await exportSequenceFrame(sequence);
  log(
    success
      ? "Successfully export current frame as png"
      : "Failed to export current frame as png"
  );
}

async function exportSequenceClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await getActiveSequence(project);
  if (!sequence) {
    log("No active sequence available for export.");
    return;
  }

  const success = await exportSequence(sequence);
  log(
    success
      ? "Successfully export sequence as MPEG2"
      : "Failed to export sequence"
  );
}

async function getExportFileExtensionClicked() {
  const project = await getProject();
  if (!project) return;

  const sequence = await getActiveSequence(project);
  if (!sequence) {
    log("No active sequence available for getting exported extension");
    return;
  }

  let presetFile;
  log("Please select a preset file for getting the export file extension");
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const file = await uxp.storage.localFileSystem.getFileForOpening({
    types: ["epr"],
  });
  if (file?.isFile && file.nativePath) {
    presetFile = file.nativePath;
  } else {
    log("Selection of preset file failed. Please try again");
    return;
  }

  try {
    const extension = await getExportFileExtension(sequence, presetFile);
    log(`Exported file extension will be ${extension}`);
  } catch (err) {
    log(`Error: ${err}`, "red");
  }
}

//import button events
async function importFilesClicked() {
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const files = await uxp.storage.localFileSystem.getFileForOpening({
    allowMultiple: true, // allow multiple files selection
  });
  const filePaths = [];
  if (files.length === 0) {
    log(`No file selected`);
    return;
  } else {
    log(`Importing files selected..`);
    for (const file of files) {
      if (file?.isFile && file.nativePath) {
        filePaths.push(file.nativePath);
      }
    }
  }

  const project = await getProject();
  if (!project) {
    log(`no active project found for import`);
    return;
  }

  try {
    const success = await importFiles(project, filePaths);
    if (success) {
      log("Import files succeeded");
    } else {
      log("Failed to import files")
    }
  } catch (err) {
    log(`Error attempting to import files to active project: ${err}`, "red");
  }
}

async function importSequencesClicked() {
  // save current proj reference
  const project = await getProject();
  if (!project) return;

  log(`Please open the project which you'd to import all its sequences`);
  // let user open the project containing sequences they'd like to import
  const newProject = await openProject();

  if (!newProject) {
    log(`Failed to open project for import`, "red");
    return;
  }

  // if no sequence exist, return and alert user
  const sequences: Array<Sequence> = await newProject.getSequences();
  if (sequences.length == 0) {
    log(`no sequence found for import`);
    return;
  }

  // import every sequence inside of project opened to previous active project
  const seqIds = [];
  for (let i = 0; i < sequences.length; i++) {
    seqIds.push(sequences[i].guid);
  }

  log(`Importing sequences into ${project.name}..`);
  // open the original active project
  await openInputProject(project.path);

  const success = await importSequences(project, newProject.path, seqIds);
  if (success) {
    log(`Import sequences succeed`);
  } else {
    log(`Failed to import sequences`);
  }
}

async function importAeComponentClicked() {
  const aeInstalled = await ppro.Utils.isAEInstalled();
  if (!aeInstalled) {
    log(
      `Please ensure that the matching version of "After Effects" is installed on this machine.`,
      `red`
    );
    return;
  }

  const project = await getProject();
  if (!project) return;

  let success = false;
  const rootItem = await project.getRootItem();

  // let user select ae composition file for import
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const file = await uxp.storage.localFileSystem.getFileForOpening({
    types: ["aep"],
  });
  if (file?.isFile && file.nativePath) {
    // check if user have input for ae composition name for import
    const aeCompName = (
      document.getElementById("ae-component-name") as HTMLInputElement
    )?.value;
    if (!aeCompName) {
      log("Please put name of ae composition in entry");
      return;
    }
    success = await importAeComponent(
      project,
      file.nativePath,
      aeCompName,
      ppro.ProjectItem.cast(rootItem)
    );
  }

  if (success) {
    log(`Import ae composition succeed`);
  } else {
    log(`Failed to import.. Did you put the correct name for composition?`);
  }
}

async function importAllAeComponentsClicked() {
  const aeInstalled = await ppro.Utils.isAEInstalled();
  if (!aeInstalled) {
    log(
      `Please ensure that the matching version of "After Effects" is installed on this machine.`,
      `red`
    );
    return;
  }

  const project = await getProject();
  if (!project) return;

  let success = false;
  const rootItem = await project.getRootItem();
  // let user select ae composition file for import
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const file = await uxp.storage.localFileSystem.getFileForOpening({
    types: ["aep"],
  });
  if (file?.isFile && file.nativePath) {
    success = await importAllAeComponents(
      project,
      file.nativePath,
      ppro.ProjectItem.cast(rootItem)
    );
  }
  if (success) {
    log(`Import all ae composition succeed`);
  } else {
    log(`Failed to import ae composition`);
  }
}

// Encode button events
async function encodeFileClicked() {
  const project = await getProject();
  if (!project) return;
  let mediaPath;
  log("Please select media file to encode");
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const mediaFile = await uxp.storage.localFileSystem.getFileForOpening({
    types: PREMIERE_MEDIA_EXTENSIONS,
  });
  if (mediaFile?.isFile && mediaFile.nativePath) {
    mediaPath = mediaFile.nativePath;
  } else {
    throw new Error("Selection of media file failed. Please try again");
  }

  log("Please select output directory for the encoded file");
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const outputFolder = await uxp.storage.localFileSystem.getFolder();
  if (!outputFolder?.nativePath) {
    throw new Error("Selection of output folder failed. Please try again");
  }

  log("Please select preset file for the encoded file");
  let presetPath;
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const presetFile = await uxp.storage.localFileSystem.getFileForOpening({
    types: ["epr"],
  });
  if (presetFile?.isFile && presetFile.nativePath) {
    presetPath = presetFile.nativePath;
  } else {
    throw new Error("Selection of preset file failed. Please try again");
  }
  const success = await encodeFile(
    mediaPath,
    outputFolder.nativePath + "output",
    presetPath
  );
  log(
    success
      ? "Successfully queued the file to AME"
      : "Failed to queue the file to AME"
  );
}

async function encodeFirstSelectedProjectItemClicked() {
  const project = await getProject();
  if (!project) return;

  log("Please select output directory for the encoded file");
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const outputFolder = await uxp.storage.localFileSystem.getFolder();
  if (!outputFolder?.nativePath) {
    throw new Error("Selection of output folder failed. Please try again");
  }

  log("Please select preset file for the encoded file");
  let presetPath;
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const presetFile = await uxp.storage.localFileSystem.getFileForOpening({
    types: ["epr"],
  });
  if (presetFile?.isFile && presetFile.nativePath) {
    presetPath = presetFile.nativePath;
  } else {
    throw new Error("Selection of preset file failed. Please try again");
  }
  const success = await encodeFirstSelectedProjectItem(
    project,
    outputFolder.nativePath + "output",
    presetPath
  );
  log(
    success
      ? "Successfully queued the first selected project item to AME"
      : "Failed to queue the first selected project item to AME"
  );
}

async function toggleEmbeddedXMPClicked() {
  const { success, state } = await toggleEmbeddedXMP();
  log(success ? `setEmbeddedXMPEnabled(${state}) succeeded` : `setEmbeddedXMPEnabled(${state}) failed`);
}

async function toggleSidecarXMPClicked() {
  const { success, state } = await toggleSidecarXMP();
  log(success ? `setSidecarXMPEnabled(${state}) succeeded` : `setSidecarXMPEnabled(${state}) failed`);
}

async function launchEncoderClicked() {
  try {
    const success = await launchEncoder();
    log(success ? "launchEncoder() succeeded" : "launchEncoder() failed");
  } catch (err) {
    log(`Error launching encoder: ${err}`, "red");
  }
}

async function startBatchEncodeClicked() {
  try {
    const success = await startBatchEncode()  ;
    log(success ? "startBatchEncode() succeeded" : "startBatchEncode() failed");
  } catch (err) {
    log(`Error starting batch encode: ${err}`, "red");
  }
}

// Transcript button events
async function importTranscriptClicked() {
  const project = await getProject();
  if (!project) return;

  let transcriptFileContent;
  log("Please select transcript file to import");
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const file = await uxp.storage.localFileSystem.getFileForOpening({
    types: ["json"],
  });
  if (file?.isFile && file.nativePath) {
    transcriptFileContent = await file.read();
  } else {
    log("Selection of transcript file failed. Please try again");
    return;
  }
  const success = await importTranscript(transcriptFileContent, project);
  log(
    success
      ? "Successfully imported transcript to clipProjectItem"
      : "Failed to import transcript"
  );
}

async function exportTranscriptClicked() {
  const project = await getProject();
  if (!project) return;

  const jsonContent = await exportTranscript(project);
  if (!jsonContent) {
    log("Failed to export transcript from clipProjectItem");
    return;
  }

  log("Please select output directory for the transcript file");
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const outputFolder = await uxp.storage.localFileSystem.getFolder();
  if (!outputFolder?.nativePath) {
    throw new Error("Selection of output folder failed. Please try again");
  }

  const fileName = "exported_transcript.json";
  try {
    const file = await outputFolder.createFile(fileName, {
      overwrite: true,
    });
    await file.write(jsonContent);
    log(
      `Successfully exported transcript to ${outputFolder.nativePath}/${fileName}`
    );
  } catch (err) {
    log(`Failed to write transcript file: ${err}`, "red");
  }
}

// ProjectConverter button events

async function exportAsFinalCutProXMLClicked() {
  const project = await getProject();
  if (!project) return;

  const activeSequence = await getActiveSequence(project);
  if (!activeSequence) {
    log("No active sequence found", "red");
    return;
  }

  log("Please select output directory for Final Cut Pro XML export");
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const outputFolder = await uxp.storage.localFileSystem.getFolder();
  if (!outputFolder?.nativePath) {
    log("Selection of output folder failed. Please try again", "red");
    return;
  }

  const outputFilePath = `${outputFolder.nativePath}/${activeSequence.name}.xml`;
  const success = await exportAsFinalCutProXML(activeSequence, outputFilePath);
  log(
    success
      ? `Successfully exported Final Cut Pro XML to ${outputFilePath}`
      : "Failed to export as Final Cut Pro XML",
    success ? undefined : "red"
  );
}

async function exportAsOpenTimelineIOClicked() {
  const project = await getProject();
  if (!project) return;

  const activeSequence = await getActiveSequence(project);
  if (!activeSequence) {
    log("No active sequence found", "red");
    return;
  }

  log("Please select output directory for OpenTimelineIO export");
  // @ts-expect-error - uxp.storage.localFileSystem is not typed correctly
  const outputFolder = await uxp.storage.localFileSystem.getFolder();
  if (!outputFolder?.nativePath) {
    log("Selection of output folder failed. Please try again", "red");
    return;
  }

  const outputFilePath = `${outputFolder.nativePath}/${activeSequence.name}.otio`;
  const success = await exportAsOpenTimelineIO(activeSequence, outputFilePath);
  log(
    success
      ? `Successfully exported OpenTimelineIO to ${outputFilePath}`
      : "Failed to export as OpenTimelineIO",
    success ? undefined : "red"
  );
}

/* UXP Host Environment button events */

async function logUXPHostInfoClicked() {
  await logHostInfo();
}

/* Drag and Drop (3rd-Party) button events */

async function addDragAndDropFilesClicked() {
  await addDragAndDropFiles();
}

function clearDragAndDropFilesClicked() {
  clearDragAndDropFiles();
}

/* Tab switching */

function showTab(tab: "apis" | "dnd") {
  clearLog();
  for (const name of ["apis", "dnd"] as const) {
    const isActive = name === tab;
    document.querySelector(`#tab-${name}`)?.classList.toggle("active", isActive);
    document
      .querySelector(`#tab-btn-${name}`)
      ?.classList.toggle("active", isActive);
  }
  // Active Project/Sequence context isn't relevant to drag & drop
  document
    .querySelector(".title-heading")
    ?.classList.toggle("hidden", tab === "dnd");
}

function setupTabs() {
  registerClick("tab-btn-apis", () => showTab("apis"));
  registerClick("tab-btn-dnd", () => showTab("dnd"));
}

window.addEventListener("load", async () => {
  setupTabs();

  /* Drag and Drop (3rd-Party) registering */
  registerClick("dnd-add-files", addDragAndDropFilesClicked);
  registerClick("dnd-clear", clearDragAndDropFilesClicked);
  renderDragAndDropList();

  /* 27.1.0 button event registration */
  registerClick("component-getinstancename", getComponentInstanceNameClicked);
  registerClick("component-createsetinstancenameaction", setComponentInstanceNameClicked);
  registerClick("componentparam-getinterpolationatkeyframe", getComponentParamInterpolationModeClicked);
  registerClick("effectpresets-createfile", createEffectPresetFileClicked);
  registerClick("encodermanager-exportsequencewitharea", exportSequenceWithAreaClicked);
  registerClick("keyframe-set-mogrttext-details", setMogrtTextParamDetailsClicked);
  registerClick("pluginsupport-setsdkeventmessage", setSdkEventMessageClicked);
  registerClick("project-getopenprojects", printOpenProjectDetailsClicked);
  registerClick("projectpanel-getaudiochannelcount", printSelectedAudioChannelCountClicked);
  registerClick("projectpanel-getaudiochanneltype", printSelectedAudioChannelTypeClicked);
  registerClick("projectpanel-getvideoframerect", printSelectedVideoFrameRectClicked);
  registerClick("projectpanel-isstill", checkClipIsStillClicked);
  registerClick("projectpanel-createdetachproxyaction", createDetachProxyActionClicked);
  registerClick("projectactions-createadjustmentlayer", createAdjustmentLayerClicked);
  registerClick("projectactions-createcolormatte", createColorMatteClicked);
  registerClick("projectactions-createtransparentvideo", createTransparentVideoClicked);
  registerClick("clipspeed-createsetclipspeedaction", setClipSpeedClicked);
  registerClick("track-getlockstate", getTrackLockStateClicked);
  registerClick("track-setlockstate", setTrackLockStateClicked);
  registerClick("track-gettargetstate", getTrackTargetStateClicked);
  registerClick("track-settargetstate", setTrackTargetStateClicked);
  registerClick("sequence-gettrackitems-captiontrackitems", getCaptionTrackDetailsClicked);
  registerClick("sequenceeditor-razor-all-tracks", razorAllTracksClicked);
  registerClick("sequenceeditor-razor-video-tracks", razorVideoTracksClicked);

  setupWorkspaces();
  registerClick("workspacesmanager-setworkspace", setWorkspaceClicked);

  /* 27.0.0 button events registering */
  registerClick("keyframe-print-mogrtcomment-details", printMogrtCommentParamDetailsClicked)
  registerClick("keyframe-print-mogrttext-details", printMogrtTextParamDetailsClicked)
  registerClick("ticktime-timetotimecode", logActiveSequenceTimecodeClicked);
  registerClick("ticktime-timecodetotime", logTimecodeAsTickTimeClicked);
  registerClick("log-full-host-name-and-version", logFullHostNameAndVersionClicked);

  /* 26.5.0 button events registering */
  registerClick("c2pa-service-get-manifest", getC2paManifestClicked);
  registerClick("media-manager-purge-media-cache", purgeMediaCacheClicked);
  registerClick("transcript-transcribe-clipprojectitem", transcribeClipProjectItemClicked);
  registerClick("log-host-application-path", logHostApplicationPathClicked);
  registerClick("log-host-background-color", logHostBackgroundColorClicked);
  registerClick("workareautils-get-work-area-in-point", getWorkAreaInPointClicked);
  registerClick("workareautils-get-work-area-out-point", getWorkAreaOutPointClicked);
  registerClick("workareautils-set-work-area-in-point", setWorkAreaInPointClicked);
  registerClick("workareautils-set-work-area-out-point", setWorkAreaOutPointClicked);
  registerClick("workareautils-set-work-area-in-out-points", setWorkAreaInOutPointsClicked);

  /* 26.3.0 button events registering */
  registerClick("set-audio-track-name", setAudioTrackNameClicked);
  registerClick("set-caption-track-name", setCaptionTrackNameClicked);
  registerClick("show-guid-for-all-markers", showGuidForAllMarkersClicked);
  registerClick("has-object-mask", hasObjectMaskClicked);
  registerClick("create-sequence-with-preset-path", createSequenceWithPresetPathClicked);
  registerClick("export-aaf", exportAAFClicked);
  registerClick("project-panel-create-sub-clips", createSubClipsFromSelectionClicked);
  registerClick("set-source-monitor-position", setSourceMonitorPositionClicked);
  registerClick("query-supported-languages", querySupportedLanguagesClicked);
  registerClick("has-transcript", hasTranscriptClicked);
  registerClick("set-video-track-name", setVideoTrackNameClicked);

  //project events registering
  registerClick("open-project", openProjectClicked);
  registerClick("active-project", getActiveProjectClicked);
  registerClick("active-sequence-project", getActiveSequenceClicked);
  registerClick("open-from-id-project", getProjectFromIdClicked);
  registerClick("get-insertion-bin-project", getInsertionBinClicked);
  registerClick("get-all-sequences-project", getAllSequencesClicked);
  registerClick("open-sequence-project", openSequenceClicked);
  registerClick('pause-project"', pauseGrowingClicked);
  registerClick("save-project", saveProjectClicked);
  registerClick("save-as-project", saveAsProjectClicked);
  registerClick(
    "get-supported-luminances-project",
    getSupportedGraphicsWhiteLuminancesClicked
  );
  registerClick(
    "get-luminance-project",
    getCurrentGraphicsWhiteLuminanceClicked
  );
  registerClick("close-project", closeProjectClicked);
  registerClick("close-sequence", closeSequenceClicked);
  registerClick("is-project-file", isProjectFileClicked);

  //sequence events registering
  registerClick("get-sequence-settings", getSequenceSettingsClicked);
  registerClick("set-sequence-settings", setSequenceSettingsClicked);
  registerClick("set-sequence-in-out-point", setSequenceInOutPointClicked);
  registerClick("get-sequence-from-id", getSequenceClicked);
  registerClick("set-active-sequence", setActiveSequenceClicked);
  registerClick("create-sequence", createSequenceClicked);
  registerClick("create-media-sequence", createSequenceFromMediaClicked);
  registerClick("get-caption-track-count", getCaptionTrackCountClicked);
  registerClick("get-video-track-sequence", getVideoTrackClicked);
  registerClick("get-selection-sequence", getSequenceSelectionClicked);
  registerClick("set-selection-sequence", setSequenceSelectionClicked);
  registerClick("create-sub-sequence", createSubsequenceClicked);
  registerClick("overwrite-item", overwriteItemClicked);
  registerClick("insert-item", insertItemClicked);
  registerClick("insert-mogrt", insertMogrtClicked);
  registerClick("clone-selected-item", cloneSelectedItemClicked);
  registerClick("remove-selected-items", removeSelectedItemClicked);
  registerClick("trim-selected-item", trimSelectedItemClicked);
  registerClick("trim-handles", trimHandlesClicked);
  registerClick(
    "rename-first-selected-trackItem",
    renameFirstSelectedTrackItemClicked
  );
  registerClick("get-video-frame-rate", getVideoFrameRateClicked);
  registerClick("set-video-frame-rate", setVideoFrameRateClicked);

  //marker events registering
  registerClick("marker-comment", createMarkerCommentClicked);
  registerClick("marker-chapter", createMarkerChapterClicked);
  registerClick("marker-weblink", createMarkerWeblinkClicked);
  registerClick("marker-flashcuepoint", createMarkerFlashCuePointClicked);
  registerClick("marker-movemarker", moveMarkerClicked);
  registerClick("marker-removemarker", removeMarkerClicked);
  registerClick("marker-info-sequence", getSequenceMarkerInfoClicked);
  registerClick(
    "set-first-sequence-marker-color",
    setFirstSequenceMarkerColorClicked
  );

  //metadata events registering
  registerClick("get-project-metadata", getProjectMetadataClicked);
  registerClick("get-xmp-metadata", getXMPMetadataClicked);
  registerClick(
    "get-projectcolumns-metadata",
    getProjectColumnsMetadataClicked
  );
  registerClick("get-projectpanel-metadata", getProjectPanelMetadataClicked);
  registerClick("set-xmp-metadata", setXMPMetadataClicked);
  registerClick("set-projectpanel-metadata", setProjectPanelMetadatClicked);
  registerClick(
    "add-property-metadata-schema",
    addPropertiesToMetadataSchemaClicked
  );
  registerClick("set-project-metadata", setProjectMetadataClicked);

  //source monitor events registering
  registerClick("open-filePath", openFilePathClicked);
  registerClick("open-projectItem", openProjectItemClicked);
  registerClick("play", playClicked);
  registerClick("get-pos", getPositionClicked);
  registerClick("close-clip", closeClipClicked);
  registerClick("close-all-clips", closeAllClipsClicked);

  //keyframe events registering
  registerClick("set-value", setValueClicked);
  registerClick("get-start-value", getStartValueClicked);
  registerClick("add-keyframe", addKeyframeClicked);
  registerClick("get-keyframes", getKeyframesClicked);
  registerClick("get-keyfram-time", getKeyframeClicked);
  registerClick("set-interpolation", setInterpolationClicked);

  //project panel item events registering
  registerClick("get-project-items", getProjectItemsClicked);
  registerClick("get-selected-project-items", getSelectedProjectItemsClicked);
  registerClick("get-project-items-proxy-info", getProjectItemsProxyInfoClicked);
  registerClick("get-originating-project-path", getOriginatingProjectPathClicked);
  registerClick("get-media-path", getMediaFilePathClicked);
  registerClick("get-media-info", getMediaInfoClicked);
  registerClick("set-media-start", setMediaStartClicked);
  registerClick("get-first-project-item-id", getFirstProjectItemIdClicked);
  registerClick("get-first-project-item-type", getFirstProjectItemTypeClicked);
  registerClick(
    "get-first-project-item-color-label",
    getFirstProjectItemColorLabelClicked
  );
  registerClick(
    "set-first-project-item-color-label",
    setFirstProjectItemColorLabelClicked
  );
  registerClick("create-bin", createBinClicked);
  registerClick("create-smart-bin", createSmartBinClicked);
  registerClick("rename-bin", renameBinClicked);
  registerClick("remove-item", removeItemClicked);
  registerClick("move-item", moveItemClicked);
  registerClick("project-item-set-in-point", setInPointClicked);
  registerClick("project-item-set-out-point", setOutPointClicked);
  registerClick("set-in-out-point", setInOutPointClicked);
  registerClick("clear-in-out-point", clearInOutPointClicked);
  registerClick("set-override-framerate", setOverrideFrameRateClicked);
  registerClick(
    "set-override-pixel-aspect-ratio",
    setOverridePixelAspectRatioClicked
  );
  registerClick("set-scale-to-frame-size", setScaleToFrameSizeClicked);
  registerClick("set-footage-interpretation", setFootageInterpretationClicked);
  registerClick("set-footage-interpretation", setFootageInterpretationClicked);
  registerClick("refresh-media", refreshMediaClicked);
  registerClick("attach-proxy", attachProxyClicked);
  registerClick("change-path", changePathClicked);
  registerClick("get-view-ids", getProjectViewIdsClicked);
  registerClick("get-project-from-view-id", getProjectFromViewIdClicked);
  registerClick("get-selection-from-view-id", getSelectionFromViewIdClicked);
  registerClick(
    "rename-first-selected-projectItem",
    renameFirstSelectedProjectItemClicked
  );
  registerClick(
    "sequence-check-is-done-analyzing-for-video-effects",
    checkIsDoneAnalyzingForVideoEffectsClicked
  );
  registerClick(
    "print-selected-project-item-component-chains",
    printSelectedProjectItemComponentChainsClicked
  );

  //Effects & transitions
  registerClick("get-effect-names", getEffectsNameClicked);
  registerClick("add-gamma-correction-effect", addEffectsClicked);
  registerClick("add-multiple-effects", addMultipleEffectsClicked);
  registerClick("remove-gamma-correction-effect", removeEffectsClicked);
  registerClick("get-transition-names", getTransitionNamesClicked);
  registerClick("add-transition-start", addTransitionStartClicked);
  registerClick("add-transition-end", addTransitionEndClicked);
  registerClick("remove-transition-start", removeTransitionStartClicked);
  registerClick("add-vocal-enhancer-effect", addVocalEnhancerEffectClicked);

  // Properties
  registerClick("get-sequence-property", getSampleSequencePropertyClicked);
  registerClick("set-sequence-property", setSampleSequencePropertyClicked);
  registerClick("clear-sequence-property", clearSampleSequencePropertyClicked);

  // Settings
  registerClick("get-project-setting", getScratchDiskSettingClicked);
  registerClick("set-project-setting", setScratchDiskSettingsClicked);
  registerClick("get-ingest-setting", getIngestSettingsClicked);
  registerClick("set-ingest-enabled", setIngestSettingsClicked);

  // PRProduction
  registerClick("get-active-production", getActiveProductionClicked);
  registerClick("get-production-scratch-disk-setting", getScratchDiskSettingsClicked);

  // AppPreference
  registerClick("get-autopeak-preference", getPreferenceSettingClicked);
  registerClick("set-autopeak-setting", setPreferenceSettingClicked);

  // Export
  registerClick("export-frame", exportSequenceFrameClicked);
  registerClick("export-sequence", exportSequenceClicked);
  registerClick("get-export-file-extension", getExportFileExtensionClicked);

  // Encode
  registerClick("encode-file", encodeFileClicked);
  registerClick(
    "encode-first-selected-project-item",
    encodeFirstSelectedProjectItemClicked
  );
  registerClick("toggle-embedded-xmp", toggleEmbeddedXMPClicked);
  registerClick("toggle-sidecar-xmp", toggleSidecarXMPClicked);
  registerClick("launch-encoder", launchEncoderClicked);
  registerClick("start-batch-encode", startBatchEncodeClicked);

  // Import controls
  registerClick("import-ae-component", importAeComponentClicked);
  registerClick("import-files", importFilesClicked);
  registerClick("import-all-ae-components", importAllAeComponentsClicked);
  registerClick("import-sequences", importSequencesClicked);

  // Transcript controls
  registerClick("import-transcript", importTranscriptClicked);
  registerClick("export-transcript", exportTranscriptClicked);

  // ProjectConverter controls
  registerClick("export-fcpxml", exportAsFinalCutProXMLClicked);
  registerClick("export-otio", exportAsOpenTimelineIOClicked);

  // UXP Host Environment
  registerClick("log-uxp-host-info", logUXPHostInfoClicked);

  document
    .querySelector(".clear-btn")!
    .addEventListener("click", () => clearLog());

  // add project & seq open/close/activate event listeners. Details in eventManager.ts
  await addProjSeqListeners();

  // add encoder event listeners. Details in eventManager.ts
  addEncoderListeners();
});

//Helper functions
document
  .querySelector(".clear-btn")!
  .addEventListener("click", () => clearLog());

async function getProject() {
  const activeProject = await getActiveProject();
  if (activeProject) {
    return activeProject;
  } else {
    log(`Failed to find active project`, "red");
  }
}
