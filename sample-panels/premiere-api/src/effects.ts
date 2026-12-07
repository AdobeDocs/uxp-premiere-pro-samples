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
  Project,
  Sequence,
  VideoClipTrackItem,
} from "@adobe/premierepro";

import { log } from "./utils";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const ppro = require("premierepro") as premierepro;

/**
 * Retrieves a list of currently selected VideoClipTrackItems in the given sequence.
 *
 * @param sequence
 * @returns
 */
export async function getCurrentVideoClipTrackItemsSelected(
  sequence: Sequence
): Promise<VideoClipTrackItem[]> {
  const selection = await sequence.getSelection();
  const trackItems = await selection.getTrackItems();
  return trackItems.filter(isVideoClipTrackItem);
}

/**
 * Retrieves a list of currently selected AudioCLipTrackItems in the given sequence.
 * @param sequence
 * @returns
 */
export async function getCurrentAudioClipTrackItemsSelected(
  sequence: Sequence
): Promise<AudioClipTrackItem[]> {
  const selection = await sequence.getSelection();
  const trackItems = await selection.getTrackItems();
  return trackItems.filter(isAudioClipTrackItem);
}

// Type guard predicate function used to help statically verify that the given
// trackItem _is_ a VideoClipTrackItem.
function isVideoClipTrackItem(
  trackItem: AudioClipTrackItem | VideoClipTrackItem
): trackItem is VideoClipTrackItem {
  // @ts-expect-error static typing does not have "hasInstance" details
  return trackItem instanceof ppro.VideoClipTrackItem;
}

// Type guard predicate function used to help statically verify that the given
// trackItem _is_ an AudioClipTrackItem.
function isAudioClipTrackItem(
  trackItem: AudioClipTrackItem | VideoClipTrackItem
): trackItem is AudioClipTrackItem {
  // @ts-expect-error static typing does not have "hasInstance" details
  return trackItem instanceof ppro.AudioClipTrackItem;
}

/**
 * Returns a list of the available video filter effect match names.
 *
 * Match names align with specific video effects Premiere uses to find and
 * create, whereas display name values vary depending on current language.
 *
 * @returns
 */
export async function getEffectsName(): Promise<string[]> {
  return await ppro.VideoFilterFactory.getMatchNames();
}

/**
 * Adds a Gamma Correction effect to the currently selected video track
 * for the given project and sequence.
 *
 * @param project
 * @param sequence
 * @returns
 */
export async function addEffects(project: Project, sequence: Sequence): Promise<boolean> {
  const selection = await getCurrentVideoClipTrackItemsSelected(sequence);
  if (selection == null || selection.length !== 1) {
    log("Please select one video clip to add a Gamma Correction effect to", "red");
    return false;
  }

  const videoComponentChain = await selection[0].getComponentChain();
  const newComponent = await ppro.VideoFilterFactory.createComponent(
    "PR.ADBE Gamma Correction"
  );

  try {
    let success = false;

    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const action1 = videoComponentChain.createInsertComponentAction(
          newComponent,
          2
        );
        compoundAction.addAction(action1);
      }, "createInsertComponentAction");
    });

    return success;
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }
}

/**
 * Adds Gamma Correction and Extract effects to the currently selected video track
 * item for the given project and sequence.
 *
 * @param project
 * @param sequence
 * @returns
 */
export async function addMultipleEffects(project: Project, sequence: Sequence): Promise<boolean> {
  const selection = await getCurrentVideoClipTrackItemsSelected(sequence);
  if (selection == null || selection.length !== 1) {
    log("Please select one video clip to add Gamma Correction and Extract effects to", "red");
    return false;
  }

  const videoComponentChain = await selection[0].getComponentChain();
  const newComponent1 = await ppro.VideoFilterFactory.createComponent(
    "PR.ADBE Gamma Correction"
  );
  const newComponent2 = await ppro.VideoFilterFactory.createComponent(
    "PR.ADBE Extract"
  );

  try {
    let success = false;

    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const action1 = videoComponentChain.createInsertComponentAction(
          newComponent1,
          2
        );
        const action2 = videoComponentChain.createInsertComponentAction(
          newComponent2,
          2
        );
        compoundAction.addAction(action1);
        compoundAction.addAction(action2);
      }, "Add Multiple Effects");
    });

    return success;
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }
}

/**
 * Adds a Vocal Enhancer effect to the currently selected audio track item
 * for the given project and sequence.
 *
 * @param project
 * @param sequence
 * @returns
 */
export async function addVocalEnhancerEffect(project: Project, sequence: Sequence): Promise<boolean> {
  const selection = await getCurrentAudioClipTrackItemsSelected(sequence);
  if (selection == null || selection.length !== 1) {
    log("Please select one audio clip to add a Vocal Enhancer effect to", "red");
    return false;
  }

  const [trackItem] = selection;
  const audioComponentChain = await trackItem.getComponentChain();
  const newComponent = await ppro.AudioFilterFactory.createComponentByDisplayName(
    "Vocal Enhancer",
    trackItem
  );

  try {
    let success = false;

    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const action1 = audioComponentChain.createInsertComponentAction(
          newComponent,
          2
        );
        compoundAction.addAction(action1);
      }, "createInsertComponentAction");
    });

    return success;
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }
}

/**
 * Removes the last effect from the end of the component chain for the currently
 * selected video track item of the given project and sequence.
 *
 * @param project
 * @param sequence
 * @returns
 */
export async function removeEffects(project: Project, sequence: Sequence): Promise<boolean> {
  const selection = await getCurrentVideoClipTrackItemsSelected(sequence);
  if (selection == null || selection.length != 1) {
    log("Please select one video clip to remove the last effect from", "red");
    return false;
  }

  const videoComponentChain = await selection[0].getComponentChain();

  try {
    let success = false;

    project.lockedAccess(() => {
      const initialComponentCount = videoComponentChain.getComponentCount();
      if (initialComponentCount < 3) {
        log("There are no effects to be removed");
        return;
      }

      const newComponentToBeDeleted = videoComponentChain.getComponentAtIndex(initialComponentCount);
      success = project.executeTransaction(
        (compoundAction) => {
          const action1 = videoComponentChain.createRemoveComponentAction(
            newComponentToBeDeleted
          );
          compoundAction.addAction(action1);
        },
        "createRemoveComponentAction"
      );
    });

    return success;
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }
}

/**
 * Prints the display name and instance name for each component in the given
 * Project and Sequence's selected video track item.
 *
 * Most components by default do not have an instance name set, so the printed
 * log information may be an empty string and display as an empty set of
 * parenthesis (e.g., "Motion ()"). When set the instance name is printed
 * after the display name in the UI ("Motion (Super Motion Effect!)").
 *
 * @param project
 * @param sequence
 * @returns
 * @since 27.1
 */
export async function getComponentInstanceName(
  _project: Project,
  sequence: Sequence,
): Promise<void> {
  const selection = await getCurrentVideoClipTrackItemsSelected(sequence);
  if (selection == null || selection.length != 1) {
    log("Please select one video clip to get the instance name of", "red");
    return;
  }

  try {
    const videoComponentChain = await selection[0].getComponentChain();
    const initialComponentCount = videoComponentChain.getComponentCount();
    for (let i = 0; i < initialComponentCount; i += 1) {
      const component = videoComponentChain.getComponentAtIndex(i);
      const displayName = await component.getDisplayName();
      // @ts-expect-error - Component.getInstanceName() is not typed yet!
      const instanceName = await component.getInstanceName();

      log(`${displayName} (${instanceName})`);
    }
  } catch (err) {
    log(`Failed to : ${err}`, "red");
  }
}

/**
 * Updates the instance name of the first component of the selected video
 * track item of the given Project/Sequence combination.
 *
 * @param project
 * @param sequence
 * @param name
 * @returns true if the update is successful
 * @since 27.1
 */
export async function setComponentInstanceName(
  project: Project,
  sequence: Sequence,
  name: string,
): Promise<boolean> {
  const selection = await getCurrentVideoClipTrackItemsSelected(sequence);
  if (selection == null || selection.length != 1) {
    log("Please select one video clip to get the instance name of", "red");
    return false;
  }

  let success = false;
  try {
    const videoComponentChain = await selection[0].getComponentChain();

    project.lockedAccess(() => {
      const component = videoComponentChain.getComponentAtIndex(0);
      // @ts-expect-error - Component.createSetInstanceNameAction() is not typed yet!
      const action = component.createSetInstanceNameAction(name);

      success = project.executeTransaction((compoundAction) => {
        compoundAction.addAction(action);
      }, "Set Component Instance Name");
    });
  } catch (err) {
    log(`Failed to : ${err}`, "red");
  }

  return success;
}

/**
 * Creates an effect preset file (".prfpset") based on the selected
 * video clip's "Opacity" effect details.
 *
 * The example here simply exports the Opacity effect component for the
 * selected video clip in the timeline, but the API supports both audio
 * and video clips, and can include both audio and video components. Any
 * components must be _in the order_ as they are defined in the track
 * item's component chain.
 *
 * @param sequence - The sequence to get the video clip selection from
 * @outputPath - The full path to the file to write; the file name must
 *   include a ".prfpset" extension.
 * @returns true if the file was successfully created
 * @since 27.1
 */
export async function createPreset(
  sequence: Sequence,
  outputPath: string,
): Promise<boolean> {
  const selection = await getCurrentVideoClipTrackItemsSelected(sequence);
  if (selection == null || selection.length != 1) {
    log("Please select one video clip to create an effect preset", "red");
    return false;
  }

  let success = false;
  try {
    const [videoClipTrackItem] = selection;
    const componentChain = await videoClipTrackItem.getComponentChain();
    const opacity = componentChain.getComponentAtIndex(0);

    // The first effect component found _should_ be the Opacity intrinsic
    const matchName = await opacity.getMatchName();
    if (matchName !== "AE.ADBE Opacity") {
      log(`Warning: Expected Opacity effect, instead got: ${matchName}`, "orange");
    }

    // @ts-expect-error - ppro.EffectPresets is not typed yet!
    success = await ppro.EffectPresets.createFile(
      selection[0],  // AudioClipTrackItem | VideoClipTrackItem
      [opacity], // components: Component[] | AudioFilterComponent[] | VideoFilterComponent[]
      {
        name: "My Opacity Effect",  // Name of the preset as the UI shows,
                                    // _not_ the file itself
        description: "A preset based on some opacity settings I like",  // optional
        // @ts-expect-error - Constants.EffectPresetTimingMode is not typed yet!
        timingMode: ppro.Constants.EffectPresetTimingMode.SCALE,
        outputPath,  // Full path like "/path/to/file.prfpset"
      }
    );
  } catch (err) {
    log(`Failed to write effects preset file: ${err}`, "red");
  }

  return success;
}
