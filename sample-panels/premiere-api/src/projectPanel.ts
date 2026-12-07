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
  ClipProjectItem,
  FolderItem,
  Guid,
  premierepro,
  Project,
  ProjectItem,
  RectF,
} from "@adobe/premierepro";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const ppro = require("premierepro") as premierepro;
import { log } from "./utils";

export async function getRootItem(project: Project) {
  const rootItem = await project.getRootItem();
  return rootItem;
}

export async function getProjectItems(project: Project) {
  const rootItem = await getRootItem(project);
  const projectItems = await rootItem.getItems();
  return projectItems;
}

export async function getSelectedProjectItems(project: Project) {
  const projectSelection = await ppro.ProjectUtils.getSelection(project);
  const projectItems = await projectSelection.getItems();
  return projectItems;
}

/**
 * Finds and returns the first found media clip project item in the project.
 *
 * Performs a breadth-first search through the project items, starting from the
 * root item. If `includeSequence` is true, it will also search for sequences.
 *
 * For a more targeted search, use {@link getSelectedProjectItems}.
 *
 * @param project - The project to search for a media clip project item.
 * @param includeSequence - Whether to include sequences in the search.
 * @returns The first found media clip project item or null if no media clip
 * project item is found.
 * @see getSelectedProjectItems
 */
export async function getClipProjectItem(
  project: Project,
  includeSequence = false
): Promise<ClipProjectItem | null> {
  const rootItem = await getRootItem(project);
  const projectItems: Array<ProjectItem> = await rootItem.getItems();

  let clipProjectItem: ClipProjectItem | null = null;
  for (const projectItem of projectItems) {
    const clipProjectItemCandidate = ppro.ClipProjectItem.cast(projectItem);
    if (!clipProjectItemCandidate) {
      // Not a clip — may be a folder; add its items to search.
      const folderProjectItem = ppro.FolderItem.cast(projectItem);
      if (folderProjectItem) {
        const items = await folderProjectItem.getItems();
        projectItems.push(...items);
      }
    } else {
      const acceptClip =
        includeSequence ||
        (await clipProjectItemCandidate.getContentType()) ===
          ppro.Constants.ContentType.MEDIA;
      if (acceptClip) {
        clipProjectItem = clipProjectItemCandidate;
        break;
      }
    }
  }
  if (!clipProjectItem) {
    log(
      includeSequence
        ? "No clip project item found."
        : "No media clip project item found.",
      "red"
    );
    return null;
  }
  return clipProjectItem;
}

export async function getMediaFilePath(project: Project) {
  const clipProjectItem = await getClipProjectItem(project);
  if (clipProjectItem) {
    return clipProjectItem.getMediaFilePath();
  }
  return null;
}

export async function createBin(project: Project) {
  if (!project) {
    log(`No project found.`, "red");
    return;
  }
  const rootItem = await getRootItem(project);

  let success = false;
  try {
    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const createBinAction = rootItem.createBinAction("Bin1", true);
        compoundAction.addAction(createBinAction);
      }, "Create Bin");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }

  return success;
}

export async function createSmartBin(project: Project) {
  if (!project) {
    log(`No project found.`, "red");
    return;
  }
  const rootItem = await getRootItem(project);

  let success = false;
  try {
    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const createBinAction = rootItem.createSmartBinAction("Bin2", "Bin");
        compoundAction.addAction(createBinAction);
      }, "Create Smart Bin");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }

  return success;
}

export async function createSubClips(project: Project): Promise<ProjectItem[]> {
  if (!project) {
    log(`No project found.`, "red");
    return [];
  }

  const selectedItems = await getSelectedProjectItems(project);
  const subClipsToCreate = selectedItems
    .reduce((acc, projectItem) => {
      const clipProjectItem = ppro.ClipProjectItem.cast(projectItem);
      if (clipProjectItem) {
        acc.push({
          clipProjectItem,
          name: `${projectItem.name} - Sub Clip`,
          // Each sub clip will be created in the same bin as its original clip.
          parentBin: projectItem.getParentBin(),
        });
      }
      return acc;
    }, [] as { clipProjectItem: ClipProjectItem, name: string, parentBin: FolderItem }[]);

  if (subClipsToCreate.length === 0) {
    log(`Select one or more clips to create sub clip(s) from.`, "red");
    return [];
  }

  project.lockedAccess(() => {
    const actions = subClipsToCreate.map((entry) => {
      return entry.clipProjectItem.createSubClipAction(
        entry.name,
        ppro.TickTime.createWithSeconds(0),
        ppro.TickTime.createWithSeconds(1),
        true, // hasHardBoundaries
        // These are the default values for the options, but we can override them if needed.
        {
          takeAudio: true,
          takeVideo: true,
        }
      );
    });

    project.executeTransaction((compoundAction) => {
      actions.forEach((action) => {
        compoundAction.addAction(action);
      });
    }, "Create Sub Clips");
  });

  // Collect the sub clips from each parent bin
  const subClips: ProjectItem[] = [];
  for (const entry of subClipsToCreate) {
    const items = await entry.parentBin.getItems();
    const subClip = items.find((item) => item.name === entry.name);
    if (subClip) {
      subClips.push(subClip);
    }
  }

  return subClips;
}

export async function renameBin(project: Project) {
  if (!project) {
    log(`No project found.`, "red");
    return;
  }
  const rootItem = await getRootItem(project);

  //create a bin named Bin3

  try {
    project.lockedAccess(() => {
      project.executeTransaction((compoundAction) => {
        const createBinAction = rootItem.createBinAction("Bin3", true);
        compoundAction.addAction(createBinAction);
      }, "Create Bin");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }

  const newItems: Array<ProjectItem> = await rootItem.getItems();

  const newBin = newItems.find((item) => item.name == "Bin3");
  if (!newBin) return false;

  //rename Bin3 to Bin3_rename
  let success = false;

  try {
    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const renameBinAction =
          ppro.FolderItem.cast(newBin).createRenameBinAction("Bin3_rename");
        compoundAction.addAction(renameBinAction);
      }, "Rename Bin");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }

  return success;
}

export async function removeItem(project: Project) {
  const rootItem = await getRootItem(project);

  //create a bin named Bin4
  try {
    project.lockedAccess(() => {
      project.executeTransaction((compoundAction) => {
        const createBinAction = rootItem.createBinAction("Bin4", true);
        compoundAction.addAction(createBinAction);
      }, "Create Bin");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }
  const newItems: Array<ProjectItem> = await rootItem.getItems();

  const newBin = newItems.find((item) => item.name == "Bin4");
  if (!newBin) return false;

  //setTimeout is not mandatory here, wrapping inside setTimeout to make removeItem feature visisble on project panel.
  setTimeout(async () => {
    let success = false;
    try {
      project.lockedAccess(() => {
        success = project.executeTransaction((compoundAction) => {
          const createRemoveItemAction =
            rootItem.createRemoveItemAction(newBin);
          compoundAction.addAction(createRemoveItemAction);
        }, "Remove Item");
      });
    } catch (err) {
      log(`Error: ${err}`, "red");
      return false;
    }

    if (success) {
      log("Successfully removed the item form project panel");
    }
  }, 1000);
}

export async function moveItem(project: Project) {
  const rootItem = await getRootItem(project);
  try {
    project.lockedAccess(() => {
      project.executeTransaction((compoundAction) => {
        const createBinAction = rootItem.createBinAction("Bin5", true);
        compoundAction.addAction(createBinAction);
      }, "Create Bin");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }

  try {
    project.lockedAccess(() => {
      project.executeTransaction((compoundAction) => {
        const createBinAction = rootItem.createBinAction("Bin6", true);
        compoundAction.addAction(createBinAction);
      }, "Create Bin");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }

  const newItems: Array<ProjectItem> = await rootItem.getItems();

  const newBin1 = newItems.find((item) => item.name == "Bin5");
  const newBin2 = newItems.find((item) => item.name == "Bin6");
  if (!newBin1 || !newBin2) return false;

  //setTimeout is not mandatory here, wrapping inside setTimeout to make moveitem feature visisble on project panel.
  setTimeout(async () => {
    let success = false;
    try {
      project.lockedAccess(() => {
        success = project.executeTransaction((compoundAction) => {
          const createMoveItemAction = rootItem.createMoveItemAction(
            newBin1,
            ppro.FolderItem.cast(newBin2)
          );
          compoundAction.addAction(createMoveItemAction);
        }, "Move Item");
      });
    } catch (err) {
      log(`Error: ${err}`, "red");
      return false;
    }

    if (success) {
      log("Successfully moved the item to another bin");
    }
  }, 1000);
}

export async function setInPoint(project: Project) {
  const clipProjectItem = await getClipProjectItem(project);
  if (!clipProjectItem) return false;
  const inPoint = ppro.TickTime.createWithSeconds(3);

  let success = false;
  try {
    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const action = clipProjectItem.createSetInPointAction(inPoint);
        compoundAction.addAction(action);
      }, "set in point to 3 seconds");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
  }
  return success;
}

export async function setOutPoint(project: Project) {
  const clipProjectItem = await getClipProjectItem(project);
  if (!clipProjectItem) return false;
  const outPoint = ppro.TickTime.createWithSeconds(5);

  let success = false;
  try {
    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const action = clipProjectItem.createSetOutPointAction(outPoint);
        compoundAction.addAction(action);
      }, "set out point to 5 seconds");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
  }
  return success;
}

export async function setInOutPoint(project: Project) {
  if (!project) {
    log(`No project found.`, "red");
    return;
  }
  const inPoint = ppro.TickTime.createWithSeconds(2);
  const outPoint = ppro.TickTime.createWithSeconds(4);
  const clipProjectItem = await getClipProjectItem(project, true);
  if (!clipProjectItem) return false;

  let success = false;
  try {
    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const action = clipProjectItem.createSetInOutPointsAction(
          inPoint,
          outPoint
        );
        compoundAction.addAction(action);
      }, "createSetInOutPointsAction");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }

  return success;
}

export async function clearInOutPoint(project: Project) {
  if (!project) {
    log(`No project found.`, "red");
    return;
  }
  const clipProjectItem = await getClipProjectItem(project, true);
  if (!clipProjectItem) return false;

  let success = false;
  try {
    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const action = clipProjectItem.createClearInOutPointsAction();
        compoundAction.addAction(action);
      }, "createClearInOutPointsAction");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }

  return success;
}

export async function setScaleToFrameSize(project: Project) {
  if (!project) {
    log(`No project found.`, "red");
    return;
  }
  const clipProjectItem = await getClipProjectItem(project);
  if (!clipProjectItem) return false;

  let success = false;
  try {
    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const action = clipProjectItem.createSetScaleToFrameSizeAction();
        compoundAction.addAction(action);
      }, "createSetScaleToFrameSizeAction");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }

  return success;
}
export async function refreshMedia(project: Project) {
  const clipProjectItem = await getClipProjectItem(project);
  if (!clipProjectItem) return false;
  const success = await clipProjectItem.refreshMedia();
  return success;
}

export async function setFootageInterpretation(project: Project) {
  if (!project) {
    log(`No project found.`, "red");
    return;
  }
  const clipProjectItem = await getClipProjectItem(project);
  if (!clipProjectItem) return false;
  const interpretation = await clipProjectItem.getFootageInterpretation();
  await interpretation.setFrameRate(20);
  await interpretation.setPixelAspectRatio(1.5);

  let success = false;
  try {
    project.lockedAccess(() => {
      const createSetFootageInterpretationAction =
        clipProjectItem.createSetFootageInterpretationAction(interpretation);

      success = project.executeTransaction((compoundAction) => {
        compoundAction.addAction(createSetFootageInterpretationAction);
      }, "createSetFootageInterpretationAction");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }

  return success;
}
export async function setOverrideFrameRate(project: Project) {
  const clipProjectItem = await getClipProjectItem(project);
  if (!clipProjectItem) return false;

  let success = false;
  try {
    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const action = clipProjectItem.createSetOverrideFrameRateAction(0.5);
        compoundAction.addAction(action);
      }, "createSetOverrideFrameRateAction");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }

  return success;
}

export async function setOverridePixelAspectRatio(project: Project) {
  const clipProjectItem = await getClipProjectItem(project);
  if (!clipProjectItem) return false;

  let success = false;
  try {
    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        const action = clipProjectItem.createSetOverridePixelAspectRatioAction(
          1,
          2
        );
        compoundAction.addAction(action);
      }, "createSetOverridePixelAspectRatioAction");
    });
  } catch (err) {
    log(`Error: ${err}`, "red");
    return false;
  }

  return success;
}

/**
 * Note:
 * If inHighRes is set to true, we will attach input file as high resolution footage.
 * If inHighRes is set to false, we will attach input file as proxy to projectItem without changing its media content.
 */
export async function attachProxy(project: Project, proxyFile: string) {
  const clipProjectItem = await getClipProjectItem(project);
  if (!clipProjectItem) return false;
  let success = false;
  try {
    success = await clipProjectItem.attachProxy(
      proxyFile,
      false // inHighRes, attach as proxy file
    );
  } catch (err) {
    log(`Error: ${err}`, "red");
    return success;
  }
  return success;
}

export async function changeMediaFilePath(project: Project, mediaFile: string) {
  const clipProjectItem = await getClipProjectItem(project);
  if (!clipProjectItem) return false;
  let success = false;
  try {
    success = await clipProjectItem.changeMediaFilePath(mediaFile);
  } catch (err) {
    log(`Error: ${err}`, "red");
    return success;
  }
  return success;
}

export async function getProjectViewIds() {
  return ppro.ProjectUtils.getProjectViewIds();
}

export async function getProjectFromViewId(viewId: Guid) {
  return ppro.ProjectUtils.getProjectFromViewId(viewId);
}

export async function getSelectedProjectItemsFromViewId(viewId: Guid) {
  const projectItemSelection = await ppro.ProjectUtils.getSelectionFromViewId(
    viewId
  );
  return projectItemSelection.getItems();
}

export async function renameFirstSelectedProjectItem(project: Project) {
  const selectedItems = await getSelectedProjectItems(project);
  if (selectedItems.length == 0) {
    log("No ProjectItem selected for rename");
    return false;
  }
  let success = false;
  try {
    project.lockedAccess(() => {
      const renameAction = selectedItems[0].createSetNameAction("Item 1");
      success = project.executeTransaction((compoundAction) => {
        compoundAction.addAction(renameAction);
      }, "rename projectItem to Item 1");
    });
  } catch (error) {
    log(String(error), "red");
  }
  return success;
}

export async function getMediaInfo(project: Project) {
  try {
    const clipProjectItem = await getClipProjectItem(project);
    if (!clipProjectItem) {
      log("No ClipProjectItem found in project panel");
      return null;
    }
    const media = await clipProjectItem.getMedia();
    if (!media) {
      log("Failed to access media");
      return null;
    }
    const start = media.getStart();
    const duration = media.getDuration();
    return {
      name: clipProjectItem.name,
      start: start.seconds,
      duration: duration.seconds,
    };
  } catch (error) {
    log(String(error), "red");
  }
  return null;
}

export async function setMediaStart(project: Project) {
  let success = false;
  try {
    const clipProjectItem = await getClipProjectItem(project);
    if (!clipProjectItem) {
      log("No ClipProjectItem found in project panel");
      return false;
    }
    const media = await clipProjectItem.getMedia();
    if (!media) {
      log("Failed to access media");
      return false;
    }
    const duration = media.getDuration();
    if (duration < ppro.TickTime.TIME_ONE_SECOND) {
      log("Media Duration is smaller than 1 second");
    }

    project.lockedAccess(() => {
      const mediaSetStartAction = media.createSetStartAction(
        ppro.TickTime.TIME_ONE_SECOND
      );
      success = project.executeTransaction((compoundAction) => {
        compoundAction.addAction(mediaSetStartAction);
      }, "Set media start to 1 second");
    });
  } catch (error) {
    log(String(error), "red");
  }
  return success;
}

export async function getFirstProjectItemId(project: Project) {
  try {
    const rootItem = await getRootItem(project);
    const projectItems: Array<ProjectItem> = await rootItem.getItems();
    return projectItems.length > 0
      ? projectItems[0].getId()
      : (() => {
          throw new Error("No ProjectItem found in project panel");
        })();
  } catch (error) {
    log(String(error), "red");
  }
}

export async function getFirstProjectItemType(project: Project) {
  try {
    const rootItem = await getRootItem(project);
    const projectItems: Array<ProjectItem> = await rootItem.getItems();
    const type =
      projectItems.length > 0
        ? projectItems[0].type
        : (() => {
            throw new Error("No ProjectItem found in project panel");
          })();

    // Return type as string for better readability in the log panel
    if (type == ppro.ProjectItem.TYPE_CLIP) {
      return "CLIP";
    } else if (type == ppro.ProjectItem.TYPE_BIN) {
      return "BIN";
    } else if (type == ppro.ProjectItem.TYPE_FILE) {
      return "FILE";
    } else if (type == ppro.ProjectItem.TYPE_COMPOUND) {
      return "COMPOUND";
    } else if (type == ppro.ProjectItem.TYPE_ROOT) {
      return "ROOT";
    } else if (type == ppro.ProjectItem.TYPE_STYLE) {
      return "STYLE";
    } else {
      return "UNKNOWN";
    }
  } catch (error) {
    log(String(error), "red");
  }
}

export async function getFirstProjectItemColorLabel(project: Project) {
  try {
    const rootItem = await getRootItem(project);
    const projectItems: Array<ProjectItem> = await rootItem.getItems();
    let colorLabelIndex: number;
    if (projectItems.length > 0) {
      colorLabelIndex = await projectItems[0].getColorLabelIndex();
    } else {
      throw new Error("No ProjectItem found in project panel");
    }

    const colorLabelDict = {
      [ppro.Constants.ProjectItemColorLabel.VIOLET]: "VIOLET",
      [ppro.Constants.ProjectItemColorLabel.BLUE]: "BLUE",
      [ppro.Constants.ProjectItemColorLabel.GREEN]: "GREEN",
      [ppro.Constants.ProjectItemColorLabel.YELLOW]: "YELLOW",
      [ppro.Constants.ProjectItemColorLabel.CERULEAN]: "CERULEAN",
      [ppro.Constants.ProjectItemColorLabel.BROWN]: "BROWN",
      [ppro.Constants.ProjectItemColorLabel.FOREST]: "FOREST",
      [ppro.Constants.ProjectItemColorLabel.IRIS]: "IRIS",
      [ppro.Constants.ProjectItemColorLabel.LAVENDER]: "LAVENDER",
      [ppro.Constants.ProjectItemColorLabel.MAGENTA]: "MAGENTA",
      [ppro.Constants.ProjectItemColorLabel.MANGO]: "MANGO",
      [ppro.Constants.ProjectItemColorLabel.PURPLE]: "PURPLE",
      [ppro.Constants.ProjectItemColorLabel.ROSE]: "ROSE",
      [ppro.Constants.ProjectItemColorLabel.TAN]: "TAN",
      [ppro.Constants.ProjectItemColorLabel.TEAL]: "TEAL",
    };
    return colorLabelDict[colorLabelIndex] || "NONE";
  } catch (error) {
    log(String(error), "red");
  }
}

export async function setFirstProjectItemColorLabel(project: Project) {
  try {
    const rootItem = await getRootItem(project);
    const projectItems: Array<ProjectItem> = await rootItem.getItems();
    if (projectItems.length == 0) {
      throw new Error("No ProjectItem found in project panel");
    }
    const success = project.lockedAccess(() => {
      project.executeTransaction((compoundAction) => {
        const setColorLabelAction = projectItems[0].createSetColorLabelAction(
          ppro.Constants.ProjectItemColorLabel.MAGENTA
        );
        compoundAction.addAction(setColorLabelAction);
      }, "set ProjectItem Color Label to MAGENTA");
    });
    return success;
  } catch (error) {
    log(String(error), "red");
    return false;
  }
}

/**
 * Get the originating project path for the selected clip project item
 * @param project - The project containing the clip
 * @return [string | null] Originating project path or null if failed
 */
export async function getOriginatingProjectPath(project: Project): Promise<string | null> {
  try {
    const clipProjectItem = await getClipProjectItem(project);
    if (!clipProjectItem) {
      log("No clip project item found or selected", "red");
      return null;
    }

    const path = await clipProjectItem.getOriginatingProjectPath();

    if (path === "") {
      return "No originating project found";
    }

    return path;
  } catch (e) {
    log(`Error getting originating project path: ${e}`, "red");
    return null;
  }
}

const MEDIA_TYPE_TO_STRING_MAP = {
  [ppro.Constants.MediaType.VIDEO]: "VIDEO",
  [ppro.Constants.MediaType.AUDIO]: "AUDIO",
}

/**
 * Gets the selected entries in the Project Panel and, for each ClipProjectItem,
 * prints whether or not there is a component chain for each media type.
 *
 * @param project - The project to print the component chains for
 */
export async function printSelectedProjectItemComponentChains(project: Project): Promise<void> {
  try {
    const projectItems = await getSelectedProjectItems(project);
    if (projectItems.length === 0) {
      log("No project items selected", "red");
      return;
    }

    for (const projectItem of projectItems) {
      const clipProjectItem = ppro.ClipProjectItem.cast(projectItem);
      if (!clipProjectItem) {
        continue;
      }

      for (const mediaType of [ppro.Constants.MediaType.VIDEO, ppro.Constants.MediaType.AUDIO]) {
        const componentChain = await clipProjectItem.getComponentChain(mediaType);
        if (componentChain) {
          log(`${projectItem.name} has a component chain for ${MEDIA_TYPE_TO_STRING_MAP[mediaType]}`);
        }
      }
    }
  } catch (error) {
    log(`Error printing has component chains: ${error}`, "red");
  }
}

/**
 * Gets the selected entries in the Project Panel and, for each ClipProjectItem,
 * prints whether or not the clip represents still imagery.
 *
 * @param project - The project to print still imagery info for
 */
export async function checkIfSelectedProjectItemsAreStills(project: Project): Promise<void> {
  try {
    const projectItems = await getSelectedProjectItems(project);
    if (projectItems.length === 0) {
      log("No project items selected", "red");
      return;
    }

    for (const projectItem of projectItems) {
      const clipProjectItem = ppro.ClipProjectItem.cast(projectItem);
      if (!clipProjectItem) {
        continue;
      }

      // @ts-expect-error - ClipProjectItem.isStill is not typed yet!
      const result = clipProjectItem.isStill() ? "is" : "is not";
      log(`${clipProjectItem.name} ${result} a still`);
    }
  } catch (error) {
    log(`Error checking if project items are stils: ${error}`, "red");
  }
}

/**
 * Gets the selected entries in the Project Panel and, for each ClipProjectItem,
 * detaches any proxies from them.
 *
 * @param project - The project to detach proxies from
 */
export async function detachProxiesFromClipProjectItems(project: Project): Promise<boolean> {
  try {
    const projectItems = await getSelectedProjectItems(project);
    if (projectItems.length === 0) {
      log("No project items selected", "red");
      return false;
    }

    const clipProjectItems: ClipProjectItem[] = [];
    for (const projectItem of projectItems) {
      const clipProjectItem = ppro.ClipProjectItem.cast(projectItem);
      if (!clipProjectItem) {
        continue;
      }

      if (!(await clipProjectItem.hasProxy())) {
        continue;
      }

      clipProjectItems.push(clipProjectItem);
    }

    if (clipProjectItems.length === 0) {
      log("No selected clip items with proxies")
      return false;
    }

    let success = false;
    project.lockedAccess(() => {
      success = project.executeTransaction((compoundAction) => {
        for (const clipProjectItem of clipProjectItems) {
          // @ts-expect-error - createDetachProxyAction is not typed yet!
          compoundAction.addAction(clipProjectItem.createDetachProxyAction());
        }
      }, "Detach selected proxies");
    });

    return success;
  } catch (error) {
    log(`Error detaching proxies from selection: ${error}`, "red");
    return false;
  }
}

/**
 * Prints the frame rect (width x height) of all selected ClipProjectItems.
 *
 * @param project - The project to get the current selection's details from
 * @returns
 */
export async function printSelectedVideoFrameRect(project: Project): Promise<void> {
  const projectItems = await getSelectedProjectItems(project);
  if (projectItems.length === 0) {
    log("No project items selected", "red");
    return;
  }

  let count = 0;
  for (const projectItem of projectItems) {
    const clipProjectItem = ppro.ClipProjectItem.cast(projectItem);
    if (!clipProjectItem) {
      continue;
    }

    // @ts-expect-error - getVideoFrameRect is not typed yet!
    const frameRect: RectF | null = clipProjectItem.getVideoFrameRect();
    if (frameRect) {
      log(`${clipProjectItem.name} has a frame rect of ${frameRect.width}x${frameRect.height}`);
    } else {
      log(`${clipProjectItem.name} does not have a video stream`);
    }
    count += 1;
  }

  if (count === 0) {
    log("None of the currently selected ProjectItems are clips", "red");
  }
}

/**
 * Prints the audio channel count of all selected ClipProjectItems.
 *
 * @param project - The project to get the current selection's details from
 * @returns
 */
export async function printSelectedAudioChannelCount(project: Project): Promise<void> {
  const projectItems = await getSelectedProjectItems(project);
  if (projectItems.length === 0) {
    log("No project items selected", "red");
    return;
  }

  let count = 0;
  for (const projectItem of projectItems) {
    const clipProjectItem = ppro.ClipProjectItem.cast(projectItem);
    if (!clipProjectItem) {
      continue;
    }

    // @ts-expect-error - getAudioChannelCount is not typed yet!
    const channelCount: number | null = clipProjectItem.getAudioChannelCount();
    if (channelCount != null) {
      log(`${clipProjectItem.name} has an audio channel count of ${channelCount}`);
    } else {
      log(`${clipProjectItem.name} does not have an audio stream`);
    }
    count += 1;
  }

  if (count === 0) {
    log("None of the currently selected ProjectItems are clips", "red");
  }
}

/**
 * Prints the audio channel type of all selected ClipProjectItems.
 *
 * @param project - The project to get the current selection's details from
 * @returns
 */
export async function printSelectedAudioChannelType(project: Project): Promise<void> {
  const projectItems = await getSelectedProjectItems(project);
  if (projectItems.length === 0) {
    log("No project items selected", "red");
    return;
  }

  const AUDIO_CHANNEL_TYPE_MAP = {
    [ppro.Constants.AudioChannelType.MONO]: "Mono",
    [ppro.Constants.AudioChannelType.MULTI]: "Multi Channel",
    [ppro.Constants.AudioChannelType.STEREO]: "Stereo",
    [ppro.Constants.AudioChannelType.SURROUND_51]: "5.1 Surround",
    // @ts-expect-error - Constant not typed yet!
    [ppro.Constants.AudioChannelType.FOUR_CHANNEL]: "Four Channel",
    // @ts-expect-error - Constant not typed yet!
    [ppro.Constants.AudioChannelType.EIGHT_CHANNEL]: "Eight Channel",
  } as const;

  let count = 0;
  for (const projectItem of projectItems) {
    const clipProjectItem = ppro.ClipProjectItem.cast(projectItem);
    if (!clipProjectItem) {
      continue;
    }

    // @ts-expect-error - getAudioChannelType is not typed yet!
    const channelType: Constants.AudioChannelType | null = clipProjectItem.getAudioChannelType();
    if (channelType != null) {
      log(`${clipProjectItem.name} has audio channel type: ${AUDIO_CHANNEL_TYPE_MAP[channelType]}`);
    } else {
      log(`${clipProjectItem.name} does not have an audio stream`);
    }
    count += 1;
  }

  if (count === 0) {
    log("None of the currently selected ProjectItems are clips", "red");
  }
}

/**
 * Creates a new adjustment layer ProjectItem and places it in the root bin.
 *
 * The ProjectItem will have the default name "Adjustment Layer" matching the
 * UI workflow for performing the same action.
 *
 * @param project - The Project to create the Adjustment Layer in
 * @returns true if the adjustment layer creation succeeds
 * @since 27.1
 */
export function createAdjustmentLayer(project: Project): boolean {
  let success = false;
  try {
    project.lockedAccess(() => {
      // @ts-expect-error - ProjectActions is not typed yet!
      const action: Action = ppro.ProjectActions.createAdjustmentLayerProjectItemAction(
        project,
      );

      success = project.executeTransaction((compoundAction) => {
        compoundAction.addAction(action);
      }, "Create Adjustment Layer");
    });
  } catch (err) {
    log(`Failed to create an adjustment layer: ${err}`, "red");
  }

  return success;
}

/**
 * Creates a new color matte ProjectItem and places it in the root bin.
 *
 * The ProjectItem will have the name "My Color Matte" as configured by the
 * API's options argument, though by default will be "Color Matte" matching
 * the UI workflow for performing the same action. The color matte will also
 * be a random color by setting the `color` argument's red, green, and blue
 * `Color` channels using {@link Math.random()}.
 *
 * @param project - The Project to create the Color Matte in
 * @returns true if the color matte creation succeeds
 * @since 27.1
 */
export function createColorMatte(project: Project): boolean {
  let success = false;
  try {
    const color = new ppro.Color(
      Math.random(),
      Math.random(),
      Math.random(),
      1,
    );

    project.lockedAccess(() => {
      // @ts-expect-error - ProjectActions is not typed yet!
      const action: Action = ppro.ProjectActions.createColorMatteProjectItemAction(
        project,
        color,
        null,  // Use frame rate from project settings
        {
          name: "My Color Matte",
        }
      );

      success = project.executeTransaction((compoundAction) => {
        compoundAction.addAction(action);
      }, "Create Color Matte");
    });
  } catch (err) {
    log(`Failed to create a color matte: ${err}`, "red");
  }

  return success;
}

/**
 * Creates a new transparent video ProjectItem and places it in the root bin.
 *
 * The ProjectItem will have the default name "Transparent Video" matching the
 * UI workflow for performing the same action.
 *
 * @param project - The Project to create the Transparent Video in
 * @returns true if the transparent video creation succeeds
 * @since 27.1
 */
export function createTransparentVideo(project: Project): boolean {
  let success = false;
  try {
    project.lockedAccess(() => {
      // @ts-expect-error - ProjectActions is not typed yet!
      const action: Action = ppro.ProjectActions.createTransparentVideoProjectItemAction(
        project,
      );

      success = project.executeTransaction((compoundAction) => {
        compoundAction.addAction(action);
      }, "Create Transparent Video");
    });
  } catch (err) {
    log(`Failed to create a transparent video: ${err}`, "red");
  }

  return success;
}
