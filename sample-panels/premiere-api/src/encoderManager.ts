/*************************************************************************
 * ADOBE CONFIDENTIAL
 * ___________________
 *
 * Copyright 2025 Adobe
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
  Project,
  ProjectItem,
  Sequence,
} from "@adobe/premierepro";

import { getSelectedProjectItems } from "./projectPanel.js";
import { log } from "./utils";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const ppro = require("premierepro") as premierepro;

/**
 * Encode selected media file to AME
 */
export async function encodeFile(
  mediaPath: string,
  outputPath: string,
  presetPath: string
) {
  try {
    log(`Queueing ${mediaPath} to Adobe Media Encoder`);
    const encoderManager = ppro.EncoderManager.getManager();
    if (!encoderManager.isAMEInstalled) {
      throw new Error(
        "Adobe Media Encoder is not installed or version is not compatible"
      );
    }

    return encoderManager.encodeFile(
      mediaPath,
      outputPath,
      presetPath,
      ppro.TickTime.TIME_ZERO, // start at beginning
      ppro.TickTime.TIME_INVALID // invalid so it will encode to end
    );
  } catch (e) {
    log(`Error: ${e}`, "red");
    return false;
  }
}

export async function encodeFirstSelectedProjectItem(
  project: Project,
  outputPath: string,
  presetPath: string
) {
  try {
    const encoderManager = ppro.EncoderManager.getManager();
    if (!encoderManager.isAMEInstalled) {
      throw new Error(
        "Adobe Media Encoder is not installed or version is not compatible"
      );
    }
    const selectedProjectItems: ProjectItem[] = await getSelectedProjectItems(
      project
    );
    if (selectedProjectItems.length == 0) {
      throw new Error("No projectItem selected in project panel for encode");
    }

    const clipProjectItem = ppro.ClipProjectItem.cast(selectedProjectItems[0]);
    if (!clipProjectItem) {
      throw new Error("First selected project item is not a clip");
    }

    log("Queueing first selected project item to Adobe Media Encoder");
    return encoderManager.encodeProjectItem(
      clipProjectItem,
      outputPath,
      presetPath,
      0 // 0 = entire, 1 = in/out, 2 = work area (only valid for sequence clipProjectItem input)
    );
  } catch (e) {
    log(`Error: ${e}`, "red");
    return false;
  }
}


let embeddedXMPState = false;
export async function toggleEmbeddedXMP(): Promise<{ success: boolean; state: boolean }> {
  try {
    embeddedXMPState = !embeddedXMPState;
    const encoderManager = ppro.EncoderManager.getManager();
    const success = await encoderManager.setEmbeddedXMPEnabled(embeddedXMPState);
    return { success, state: embeddedXMPState };
  } catch (e) {
    log(`Error: ${e}`, "red");
    return { success: false, state: embeddedXMPState };
  }
}

let sidecarXMPState = false;
export async function toggleSidecarXMP(): Promise<{ success: boolean; state: boolean }> {
  try {
    sidecarXMPState = !sidecarXMPState;
    const encoderManager = ppro.EncoderManager.getManager();
    const success = await encoderManager.setSidecarXMPEnabled(sidecarXMPState);
    return { success, state: sidecarXMPState };
  } catch (e) {
    log(`Error: ${e}`, "red");
    return { success: false, state: sidecarXMPState };
  }
}

export async function launchEncoder(): Promise<boolean> {
  try {
    const encoderManager = ppro.EncoderManager.getManager();
    return encoderManager.launchEncoder();
  } catch (e) {
    log(`Error: ${e}`, "red");
    return false;
  }
}

export async function startBatchEncode(): Promise<boolean> {
  try {
    const encoderManager = ppro.EncoderManager.getManager();
    return encoderManager.startBatchEncode();
  } catch (e) {
    log(`Error: ${e}`, "red");
    return false;
  }
}

/**
 * Declared inline for now until its added in @adobe/premierepro types
 */
export enum ExportArea {
  IN_TO_OUT,
  FULL,
  WORK_AREA,
}

/**
 *
 * @param sequence
 * @param exportArea
 * @returns
 * @since 27.1
 */
export async function exportSequenceWithArea(
  sequence: Sequence,
  exportArea: ExportArea,
  outputFile: string,
  presetFile: string,
): Promise<boolean> {
  try {
    const manager = ppro.EncoderManager.getManager();

    // @ts-expect-error - exportSequenceWithArea is not typed yet
    return manager.exportSequenceWithArea(
      sequence,
      ppro.Constants.ExportType.IMMEDIATELY, // exportType
      {
        exportArea,
        outputFile,
        presetFile,
      },
    );
  } catch (err) {
    log(`Failed to export sequence with area ${exportArea}: ${err}`);
    throw err;
  }
}
