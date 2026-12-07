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
  Action,
  AudioClipTrackItem,
  AudioTrack,
  CaptionTrack,
  ClipProjectItem,
  Guid,
  premierepro,
  Project,
  ProjectItem,
  Sequence,
  SequenceSettings,
  TickTime,
  VideoClipTrackItem,
  VideoTrack,
} from "@adobe/premierepro";
import { getClipProjectItem } from "./projectPanel.js";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const ppro = require("premierepro") as premierepro;
import { log } from "./utils";

const MEDIA_START_COLUMN_ID = "Column.Intrinsic.MediaStart";
const MEDIA_END_COLUMN_ID = "Column.Intrinsic.MediaEnd";

async function getInfoFromSettings(settings: SequenceSettings) {
  const frameRect = await settings.getVideoFrameRect();
  const par = await settings.getVideoPixelAspectRatio();
  const field = await settings.getVideoFieldType();
  const displayFormat = await settings.getVideoDisplayFormat();
  const videoFrameRate = await settings.getVideoFrameRate();

  let fieldType = "No Fields";
  if (field == ppro.Constants.VideoFieldType.LOWER_FIRST) {
    fieldType = "Lower Field First";
  } else if (field == ppro.Constants.VideoFieldType.UPPER_FIRST) {
    fieldType = "Upper Field First";
  }

  let displayFormatType: string;
  switch (displayFormat.type) {
    case ppro.Constants.VideoDisplayFormatType.FEET_FRAME_16mm:
      displayFormatType = "Feet+Frames 16mm";
      break;
    case ppro.Constants.VideoDisplayFormatType.FEET_FRAME_35mm:
      displayFormatType = "Feet+Frames 35mm";
      break;
    case ppro.Constants.VideoDisplayFormatType.FPS_23_976:
      displayFormatType = "23.976 fps";
      break;
    case ppro.Constants.VideoDisplayFormatType.FPS_25:
      displayFormatType = "25 fps";
      break;
    case ppro.Constants.VideoDisplayFormatType.FPS_29_97:
      displayFormatType = "29.97 fps";
      break;
    case ppro.Constants.VideoDisplayFormatType.FPS_29_97_NON_DROP:
      displayFormatType = "29.97 fps Non-Drop-Frame Timecode";
      break;
    case ppro.Constants.VideoDisplayFormatType.FRAMES:
      displayFormatType = "Frames";
      break;
    default:
      displayFormatType = `Format Code: ${displayFormat.type}`;
      break;
  }

  return [
    `Video Frame Size: ${frameRect.height}; Horizontal ${frameRect.width}`,
    `Pixel Aspect Ratio: ${par}`,
    `Fields: ${fieldType}`,
    `Display Format: ${displayFormatType}`,
    `Video Frame Rate: ${videoFrameRate.value} fps`,
  ];
}

export async function getVideoSettingsInfo(sequence: Sequence) {
  const settings = await sequence.getSettings();
  return getInfoFromSettings(settings);
}

export async function setSequenceSettings(
  project: Project,
  sequence: Sequence
) {
  const settings = await sequence.getSettings();
  let successPAR = false;
  let successFrameRate = false;
  const newFrameRate = ppro.FrameRate.createWithValue(32.987);
  try {
    successPAR = await settings.setVideoPixelAspectRatio(
      ppro.Constants.PixelAspectRatio.SQUARE.toString()
    );
    successFrameRate = await settings.setVideoFrameRate(newFrameRate);    project.lockedAccess(() => {
      successPAR = project.executeTransaction((compoundAction) => {
        const setSettingsAction = sequence.createSetSettingsAction(settings);
        compoundAction.addAction(setSettingsAction);
      }, "set sequence pixel aspect ratio to Square, and video frame rate to 32.987.");
    });
  } catch (err) {
    log(String(err), "red");
  }
  return successPAR && successFrameRate;
}

export async function setSequenceInOutPoint(
  project: Project,
  sequence: Sequence
) {
  let success = false;
  try {
    const sequenceEnd = await sequence.getEndTime();
    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const setInPointAction = sequence.createSetInPointAction(
          ppro.TickTime.TIME_ZERO
        );
        const setOutPoitAction = sequence.createSetOutPointAction(sequenceEnd);
        compoundAction.addAction(setInPointAction);
        compoundAction.addAction(setOutPoitAction);
      }, "set sequence in point to 0 and out point to sequence end");
    });
  } catch (err) {
    log(String(err), "red");
  }
  return success;
}

export async function getSequence(project: Project, sequenceGuid: Guid) {
  if (project) {
    return await project.getSequence(sequenceGuid);
  } else {
    log("No project found.");
  }
}

export async function setActiveSequence(project: Project, sequence: Sequence) {
  if (project) {
    return await project.setActiveSequence(sequence);
  } else {
    log("No project found.");
  }
}

export async function createSequence(project: Project, sequenceName: string) {
  if (project) {
    return await project.createSequence(sequenceName);
  } else {
    log("No project found.");
  }
}

export async function createSequenceFromMedia(
  project: Project,
  sequenceName: string
) {
  if (project) {
    const mediaItem = await getClipProjectItem(project);
    if (!mediaItem) {
      log("No media item found in the project.");
      return;
    }

    return project.createSequenceFromMedia(sequenceName, [mediaItem]);
  } else {
    log("No project found.");
  }
}

// getVideoTrackCount() and getAudioTrackCount() are also available
export async function getCaptionTrackCount(sequence: Sequence) {
  if (sequence) {
    return await sequence.getCaptionTrackCount();
  } else {
    log("No sequence found.");
  }
}

//getCaptionTrack and getAudioTrack are also available
export async function getVideoTrack(sequence: Sequence, trackIndex: number) {
  if (sequence) {
    const videoTrackCount = await sequence.getVideoTrackCount();
    if (trackIndex + 1 > videoTrackCount) {
      log(`Video track index should be less than ${videoTrackCount}`);
      return;
    }

    return await sequence.getVideoTrack(trackIndex);
  } else {
    log("No sequence found.");
  }
}

export async function getSequenceSelection(sequence: Sequence) {
  if (sequence) {
    return sequence.getSelection();
  } else {
    log("No sequence found.");
  }
}

export async function setSequenceSelection(sequence: Sequence) {
  if (sequence) {
    const trackItemSelection = await sequence.getSelection();

    const videoTrack = await sequence.getVideoTrack(0);
    const videoTrackItems = videoTrack.getTrackItems(
      ppro.Constants.TrackItemType.CLIP,
      false
    );

    if (videoTrackItems.length === 0) {
      log(`No video tracks found for the sequence ${sequence.name}.`);
    }
    trackItemSelection.addItem(videoTrackItems[0], false);

    return sequence.setSelection(trackItemSelection);
  } else {
    log("No sequence found.");
  }
}

export async function createSubsequence(sequence: Sequence) {
  if (sequence) {
    try {
      return await sequence.createSubsequence(true);
    } catch (err) {
      log("Error:" + String(err));
    }
  } else {
    log("No sequence found.");
  }
}

export async function trimSelectedItem(project: Project, sequence: Sequence) {
  let success = false;
  if (sequence) {
    try {
      const selection = await sequence.getSelection();
      const items: Array<VideoClipTrackItem | AudioClipTrackItem> =
        await selection.getTrackItems();
      if (items.length > 0) {
        const oldEnd = await items[0].getEndTime();
        // Note: This is not the best approach for precise TickTime calculation for trim
        // We are working on method that offers direct TickTime object calculation
        // For precise time calculation, please refer to steps at addHandlesToTrackItem
        const newEnd = ppro.TickTime.createWithSeconds(oldEnd.seconds - 1.0);
        project.lockedAccess(() => {
          success = project.executeTransaction((compoundAction) => {
            const action1 = items[0].createSetEndAction(newEnd);
            compoundAction.addAction(action1);
          }, "Trim end of item by 1 second");
        });
      } else {
        throw new Error("no trackItem is selected at sequence");
      }
    } catch (err) {
      log(String(err), "red");
      return success;
    }
  } else {
    log("No sequence found.");
  }
  return success;
}

/*
 * Return media start and end time of input projectItem
 */
async function getMediaStartEndTime(projectItem: ProjectItem) {
  const projectItemMetadata = await ppro.Metadata.getProjectColumnsMetadata(
    projectItem
  );
  const projItemMetadataJson = JSON.parse(projectItemMetadata);
  let projItemStartTime;
  let projItemEndTime;
  for (const currentMetadata of projItemMetadataJson) {
    if (projItemStartTime && projItemEndTime) {
      break;
    } else if (currentMetadata.ColumnID == MEDIA_START_COLUMN_ID) {
      projItemStartTime = ppro.TickTime.createWithTicks(
        currentMetadata.ColumnValue
      );
    } else if (currentMetadata.ColumnID == MEDIA_END_COLUMN_ID) {
      projItemEndTime = ppro.TickTime.createWithTicks(
        currentMetadata.ColumnValue
      );
    }
  }
  return [projItemStartTime, projItemEndTime];
}

/*
 * Add media handles to both the start and end of a track item.  Adding a handle
 * value of 1 frame to the start and end will add 1 frame of media to the start
 * of the track item, and add 1 frame of media to the end of the track item.
 *
 * To truncate clips, a negative offset value may be used (effectively removing,
 * rather than adding, media handles).
 *
 * @param project The current working project
 * @param trackItemToChange The target track item to modify
 * @param inPointOffsetFrames The number of frames to add to the start of the track item in the sequence
 * @param outPointOffsetFrames The number of frames to add to the end of the track item in the sequence
 * @returns boolean, where true indicates success, and false indicates faiure
 */
export async function addHandlesToTrackItem(
  project: Project,
  sequence: Sequence,
  trackItemToChange: VideoClipTrackItem | AudioClipTrackItem,
  inPointOffsetFrames: number = 0,
  outPointOffsetFrames: number = 0
) {
  let success = false;

  if (trackItemToChange) {
    if (
      !Number.isInteger(inPointOffsetFrames) ||
      !Number.isInteger(outPointOffsetFrames)
    ) {
      throw new Error("Frame offset arguments must be integers.");
    }

    try {
      const ticksPerSec = 254016000000;
      const projItem = await trackItemToChange.getProjectItem();
      const clipProjItem: ClipProjectItem = await ppro.ClipProjectItem.cast(
        projItem
      );
      if (!clipProjItem) {
        throw new Error("Invalid trackItem type");
      }
      const [mediaStartTime, mediaEndTime] = await getMediaStartEndTime(
        projItem
      );
      if (!mediaStartTime || !mediaEndTime) {
        throw new Error("Could not determine media start/end time.");
      }
      // Get frame rate of media and sequence
      const footageInterpretation =
        await clipProjItem.getFootageInterpretation();
      const projItemTimeBase = await footageInterpretation.getFrameRate();
      const sequenceTimeBase =
        ticksPerSec / Number(await sequence.getTimebase());
      const projItemFrameRate =
        ppro.FrameRate.createWithValue(projItemTimeBase);
      const sequenceFrameRate =
        ppro.FrameRate.createWithValue(sequenceTimeBase);

      // Get in point ticks relative to media start.
      // Ex. Media starts at 1min and In point is set as 1min1s, in point = 1s
      const originalInPoint = await trackItemToChange.getInPoint();
      const originalOutPoint = await trackItemToChange.getOutPoint();
      const originalInPointTicks = originalInPoint.ticksNumber;
      const originalOutPointTicks = originalOutPoint.ticksNumber;

      // Get in point ticks in absolute value.
      // Ex. Media start starts at 1min, absolute in point value is 1min1s.
      const absoluteInPointTicks =
        originalInPointTicks + mediaStartTime.ticksNumber;
      const absoluteOutPointTicks =
        originalOutPointTicks + mediaStartTime.ticksNumber;

      const inPointOffset = ppro.TickTime.createWithFrameAndFrameRate(
        inPointOffsetFrames,
        projItemFrameRate
      );
      const outPointOffset = ppro.TickTime.createWithFrameAndFrameRate(
        outPointOffsetFrames,
        projItemFrameRate
      );

      // We need to consider the source and sequence timebases, since we're adding handles at the sequence level,
      // but using the source timebase to modify the in/out of the trackItem source to establish those handles.
      //
      // For Example:  With a sequence at 30FPS and a source clip at 60FPS, we need to add 60 frames of source
      // in order to add 30 frames of handle at the sequence level.
      // Calculate new In/Out points. Compensate for source:sequence timebase ratio.
      const sourceSeqTimeBaseRatio =
        projItemFrameRate.value / sequenceFrameRate.value;
      const inPointOffsetTicks =
        inPointOffset.ticksNumber * sourceSeqTimeBaseRatio;
      const outPointOffsetTicks =
        outPointOffset.ticksNumber * sourceSeqTimeBaseRatio;

      const newAbsInPointTicks = absoluteInPointTicks - inPointOffsetTicks;
      const newAbsOutPointTicks = absoluteOutPointTicks + outPointOffsetTicks;
      const newInPointTicks = originalInPointTicks - inPointOffsetTicks;
      const newOutPointTicks = originalOutPointTicks + outPointOffsetTicks;

      if (
        newAbsInPointTicks >= mediaStartTime.ticksNumber &&
        newAbsOutPointTicks <= mediaEndTime.ticksNumber
      ) {
        project.lockedAccess(() => {
          success = project.executeTransaction((compoundAction) => {
            const action1 = trackItemToChange.createSetInPointAction(
              ppro.TickTime.createWithTicks(String(newInPointTicks))
            );

            const action2 = trackItemToChange.createSetOutPointAction(
              ppro.TickTime.createWithTicks(String(newOutPointTicks))
            );
            compoundAction.addAction(action1);
            compoundAction.addAction(action2);
          }, `Add Handles [${inPointOffsetFrames}F, ${outPointOffsetFrames}F]`);
        });
      } else {
        log(
          "Could not adjust trackItem in/out points due to media limits.",
          "red"
        );
      }
    } catch (err) {
      log(String(err), "red");
    }
  } else {
    log("No track item provided.", "red");
  }
  return success;
}

export async function renameFirstSelectedTrackItem(
  project: Project,
  sequence: Sequence
) {
  const selection = await sequence.getSelection();
  const items = await selection.getTrackItems();
  if (items.length == 0) {
    log("No trackItem is selected for rename");
    return false;
  }
  let success = false;
  try {
    project.lockedAccess(() => {
      const renameAction = items[0].createSetNameAction("TrackItem 1");
      success = project.executeTransaction((compoundAction) => {
        compoundAction.addAction(renameAction);
      }, "rename trackItem to TrackItem 1");
    });
  } catch (error) {
    log(String(error), "red");
  }
  return success;
}

/**
 * Rename a track to include a given prefix
 * @param project - The project containing the track
 * @param track - The track to rename
 * @param prefix - The prefix to add to the track name
 * @returns Success status
 */
export async function renameTrack(
  project: Project,
  track: AudioTrack | CaptionTrack | VideoTrack,
  prefix: "Audio" | "Caption" | "Video",
) {
  let success = false;

  try {
    project.lockedAccess(() => {
      const renameAction = track.createSetNameAction(`${prefix} ${track.name}`);
      success = project.executeTransaction((compoundAction) => {
        compoundAction.addAction(renameAction);
      }, `rename track to ${prefix} ${track.name}`);
    });
  } catch (error) {
    log(String(error), "red");
  }
  return success;
}

/**
 * Get the video frame rate of the active sequence
 * @param sequence - The sequence to get frame rate from
 * @return [string | null] Video frame rate or null if failed
 */
export async function getVideoFrameRate(sequence: Sequence): Promise<string | null> {
  try {
    const settings = await sequence.getSettings();
    const frameRate = settings.getVideoFrameRate();
    return frameRate.value.toString();
  } catch (e) {
    log(`Error getting video frame rate: ${e}`, "red");
    return null;
  }
}

/**
 * Set the video frame rate of the active sequence
 * @param project - The project containing the sequence
 * @param sequence - The sequence to modify
 * @param frameRate - The frame rate value to set
 * @return [boolean] Success status
 */
export async function setVideoFrameRate(
  project: Project,
  sequence: Sequence,
  frameRate: number
): Promise<boolean> {
  try {
    const settings = await sequence.getSettings();
    const newFrameRate = ppro.FrameRate.createWithValue(frameRate);
    const frameRateSuccess = settings.setVideoFrameRate(newFrameRate);

    let success = false;
    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const setSettingsAction = sequence.createSetSettingsAction(settings);
        compoundAction.addAction(setSettingsAction);
      }, `set video frame rate to ${frameRate}`);
    });

    return success && frameRateSuccess;
  } catch (e) {
    log(`Error setting video frame rate: ${e}`, "red");
    return false;
  }
}

/**
 * Check if the sequence is done analyzing for video effects
 * @param sequence - The sequence to check if done analyzing for video effects
 * @returns [boolean] True if done analyzing for video effects, false otherwise
 */
export async function checkIsDoneAnalyzingForVideoEffects(sequence: Sequence): Promise<boolean> {
  try {
    return sequence.isDoneAnalyzingForVideoEffects();
  } catch (e) {
    log(`Error checking if done analyzing for video effects: ${e}`, "red");
    return false;
  }
}

/**
 * Close a specific sequence in the project
 * @param project - The project containing the sequence
 * @param sequence - The sequence to close
 * @return [boolean] Success status
 */
export async function closeSequence(project: Project, sequence: Sequence): Promise<boolean> {
  try {
    if (!sequence) {
      log("No sequence provided", "red");
      return false;
    }
    if (!project) {
      log("No project provided", "red");
      return false;
    }
    return await project.closeSequence(sequence);
  } catch (e) {
    log(`Error closing sequence: ${e}`, "red");
    return false;
  }
}

/**
 * Returns whether the first video track in the sequence is locked.
 * @param _project - The project containing the sequence
 * @param sequence - The sequence to check
 * @returns true if the track is locked
 */
export async function checkTrackIsLocked(
  _project: Project,
  sequence: Sequence,
): Promise<boolean> {
  const count = await sequence.getVideoTrackCount();
  if (count === 0) {
    log(`Sequence ${sequence.name} does not have any video tracks.`, "red");
    return false;
  }

  const track = await sequence.getVideoTrack(0);
  // @ts-expect-error - locked property is not typed yet
  return track.locked;
}

/**
 * Toggles the first video track's lock state in the given sequence.
 *
 * While the example here applies to a VideoTrack, AudioTracks and
 * CaptionTracks can also be locked as well.
 *
 * Setting the track lock also fires a `TrackLockChangedEvent` that
 * can be listened for; see the `eventManager.ts` file for examples.
 *
 * @param project - The project containing the sequence
 * @param sequence - The sequence to update
 * @returns true if the lock state was successfully applied
 */
export async function toggleTrackLocked(
  project: Project,
  sequence: Sequence,
): Promise<boolean> {
  let success = false;

  const count = await sequence.getVideoTrackCount();
  if (count === 0) {
    log(`Sequence ${sequence.name} does not have any video tracks.`, "red");
    return success;
  }

  try {
    const track = await sequence.getVideoTrack(0);

    project.lockedAccess(() => {
      // @ts-expect-error - locked, createSetLockedAction not typed yet
      const action = track.createSetLockedAction(!track.locked);

      success = project.executeTransaction((compoundAction) => {
        compoundAction.addAction(action);
      }, "Lock First Video Track");
    });
  } catch (err) {
    log(`Failed to toggle track lock state: ${err}`, "red");
  }

  return success;
}

/**
 * Prints the details of the first caption track item found on the first
 * caption track of the given sequence.
 *
 * @param sequence - The sequence to view caption track item detials of
 */
export async function getCaptionTrackDetails(
  sequence: Sequence,
): Promise<void> {
  const count = await sequence.getCaptionTrackCount();
  if (count === 0) {
    log(`Sequence ${sequence.name} does not have any caption tracks.`, "red");
    return;
  }

  // Manually typing the new return type for CaptionTrack track items
  // until it's present in @adobe/premierepro TypeScript declarations
  interface CaptionDataClipTrackItem {
    getStartTime(): Promise<TickTime>;
    getEndTime(): Promise<TickTime>;
    getDuration(): Promise<TickTime>;
  }

  const index = 0;
  const track = await sequence.getCaptionTrack(index);

  const trackItems: CaptionDataClipTrackItem[] = track.getTrackItems(
    ppro.Constants.TrackItemType.CLIP,
    false,
  );
  log(`Found ${trackItems.length} track items on caption track ${index + 1}`);

  if (trackItems.length > 0) {
    const [trackItem] = trackItems;
    const startTime = await trackItem.getStartTime();
    const endTime = await trackItem.getEndTime();
    const duration = await trackItem.getDuration();

    log("Details of the first found track item:");
    log(`- Start time: ${startTime.seconds}s`);
    log(`- End time: ${endTime.seconds}s`);
    log(`- Duration: ${duration.seconds}s`);
  }
}

/**
 * Requests 2x speed for selected forward-playing finite clips, calculating a
 * frame-aligned duration intended to preserve each clip's used source range.
 * Source availability and timeline constraints can limit the actual result.
 *
 * @param project The project containing the clips
 * @param sequence The sequence containing the selected clips
 * @returns true if the transaction succeeds, not a guarantee of exact results
 * @since 27.1
 */
export async function changeSelectedTrackItemSpeed(
  project: Project,
  sequence: Sequence,
): Promise<boolean> {
  let success = false;

  try {
    const selection = await sequence.getSelection();
    const items = await selection.getTrackItems();
    if (items.length === 0) {
      log("Select at least one forward-playing finite clip.", "red");
      return false;
    }

    const settings = await sequence.getSettings();
    const frameRate = settings.getVideoFrameRate();
    const targetSpeed = 2;
    const reverseSpeed = false;
    const maintainAudioPitch = false;
    const rippleEdit = false;

    // Calculate each clip's duration independently to retain its used source range at the target speed.
    const updates = await Promise.all(items.map(async (item) => {
      const currentSpeed = await item.getSpeed();
      const currentDuration = await item.getDuration();
      // @ts-expect-error - isSpeedReversed returns a Promise<boolean> instead of Promise<number>
      const isReversed: boolean = await item.isSpeedReversed();
      if (isReversed || !Number.isFinite(currentSpeed) || currentSpeed <= 0) {
        throw new Error("This example requires forward-playing clips with positive finite speed.");
      }
      if (!Number.isFinite(currentDuration.seconds) || currentDuration.seconds <= 0) {
        throw new Error("This example requires positive finite clip durations.");
      }

      const duration = currentDuration
        .multiply(currentSpeed / targetSpeed)
        .alignToNearestFrame(frameRate);
      if (!Number.isFinite(duration.seconds) || duration.seconds <= 0) {
        throw new Error("The requested duration must be at least one sequence frame.");
      }
      return { duration, item };
    }));

    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        for (const { duration, item } of updates) {
          // @ts-expect-error - createWithTrackItems is not typed yet.
          const trackItemSelection = ppro.TrackItemSelection.createWithTrackItems([item]);

          // @ts-expect-error - ClipSpeedOptions is not typed yet.
          const options = new ppro.ClipSpeedOptions()
            .setSpeed(targetSpeed)
            .setDuration(duration)
            .setReverseSpeed(reverseSpeed)
            .setMaintainAudioPitch(maintainAudioPitch)
            .setRippleEdit(rippleEdit);

          // @ts-expect-error - ClipSpeed is not typed yet.
          const action: Action = ppro.ClipSpeed.createSetClipSpeedAction(
            trackItemSelection,
            options,
          );
          if (!compoundAction.addAction(action)) {
            throw new Error("Could not add the clip speed action to the transaction.");
          }
        }
      }, "Set selection to 2x speed");
    });
  } catch (err) {
    log(`Error changing clip speed: ${err}`, "red");
  }

  return success;
}

/**
 * Returns whether the first video track in the sequence is targeted.
 * @param sequence - The sequence to check
 * @returns true if the track is targeted
 */
export async function checkTrackIsTargeted(sequence: Sequence): Promise<boolean> {
  const count = await sequence.getVideoTrackCount();
  if (count === 0) {
    log(`Sequence ${sequence.name} does not have any video tracks.`, "red");
    return false;
  }

  const track = await sequence.getVideoTrack(0);
  // @ts-expect-error - isTargeted is not typed yet
  return track.isTargeted();
}

/**
 * Toggles the first video track's target state in the given sequence.
 *
 * while the example here applies to a VideoTrack, AudioTracks and
 * CaptionTracks can also be targeted as well.
 *
 * @param project - The project containing the sequence
 * @param sequence - The sequence to update
 * @returns true if the target state was successfully applied
 */
export async function toggleTrackTargeted(
  project: Project,
  sequence: Sequence,
): Promise<boolean> {
  const videoTrack = await sequence.getVideoTrack(0);

  let success = false;
  try {
    project.lockedAccess(() => {
      // @ts-expect-error - createSetTargetedAction, isTargeted are not typed yet!
      const action = videoTrack.createSetTargetedAction(!videoTrack.isTargeted());

      success = project.executeTransaction((compoundAction) => {
        compoundAction.addAction(action);
      }, "Toggle First Video Track Targeted");
    });
  } catch (err) {
    log(`Video Track target change failed: ${err}`, "red");
  }

  return success;
}
