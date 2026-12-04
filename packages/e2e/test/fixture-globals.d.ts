import type { Sequence } from './edge-case-sequence-helper.ts'

interface ErrorBoundaryResult {
  readonly errors: readonly string[]
  readonly [key: string]: unknown
  readonly warnings: readonly string[]
}

// The HTML module fixtures populate these properties in the browser running each test.
declare global {
  var __virtualDomDiffTestComplete: boolean | undefined
  var __virtualDomTestComplete: boolean | undefined
  var __virtualDomDiffTestCommands: readonly unknown[]
  var __virtualDomListenerRemovalClickCount: () => number
  var runEdgeCaseSequence: (scenario: Sequence) => unknown
  var __virtualDomActivityBarResult: {
    afterRemoval: {
      accountCount: number
      extensionsCount: number
      itemCount: number
      rootPreserved: boolean
      settingsCount: number
    }
    afterReinsertion: {
      accountCount: number
      extensionsCount: number
      itemCount: number
      rootPreserved: boolean
      settingsCount: number
    }
  }
  var __virtualDomAdditionalEventTypesResult: {
    afterAttach: unknown[]
    afterRemoval: unknown[]
  }
  var __virtualDomBroadAttributePropResult: {
    htmlFor: { afterUpdate: string | null; afterRemove: string | null }
    ariaAttributes: {
      afterOptionalRemoval: {
        active: string | null
        owns: string | null
        controls: string | null
        labelledBy: string | null
      }
      afterMappedRemoval: { controls: string | null; labelledBy: string | null }
    }
    idClassData: {
      afterUpdate: {
        id: string
        className: string
        dataOne: string | undefined
        dataTwo: string | undefined
        dataTwoAttribute: string | null
      }
      afterRemove: {
        id: string | null
        className: string | null
        dataOne: string | null
      }
    }
    booleanishProps: {
      disabled: unknown
      hidden: boolean | 'until-found'
      draggable: boolean
      contentEditable: string
    }
    styleAndDimensionProps: {
      afterUpdate: {
        width: string
        height: string
        top: string
        left: string
        marginTop: string
        paddingLeft: string
        paddingRight: string
        translate: string
        maskImage: string
        webkitMaskImage: string
        imageWidth: unknown
        imageHeight: unknown
      }
      afterPixelRemoval: {
        width: string
        height: string
        top: string
        left: string
        marginTop: string
        paddingLeft: string
        paddingRight: string
        translate: string
        imageWidthAttribute: string | null
        imageHeightAttribute: string | null
      }
    }
  }
  var __virtualDomBroadDragDropClipboardResult: {
    dragInfo: { legacyText: string; newText: string; newItemCount: number }
    dropAndClipboard: {
      dropFileLength: unknown
      dropFileName: unknown
      clipboardFileLength: unknown
      clipboardFileName: unknown
      pasteTextArgs: unknown
      pasteDefaultPrevented: boolean
      dropIdType:
        | 'string'
        | 'number'
        | 'bigint'
        | 'boolean'
        | 'symbol'
        | 'undefined'
        | 'object'
        | 'function'
      dropSessionFileName: unknown
      dropSessionItemCount: unknown
      dropSessionText: unknown
    }
    updatedDragMetadata: { firstText: string; secondText: string }
  }
  var __virtualDomErrorBoundaryResult: ErrorBoundaryResult
  var __virtualDomEventArgumentCoverageResult: {
    checkbox: unknown
    keyboard: unknown
    link: readonly [href: string, ...args: readonly unknown[]]
    image: readonly [src: string, ...args: readonly unknown[]]
  }
  var __virtualDomConditionalPreventionResult: {
    commands: unknown[]
    divDefaultPrevented: boolean
    divDispatchResult: boolean
    inputDefaultPrevented: boolean
    inputDispatchResult: boolean
  }
  var __virtualDomBroadEventCoverageResult: {
    registeredEventArgs: {
      inputArgs: unknown
      beforeInputArgs: unknown
      beforeInputDefaultPrevented: boolean
      beforeInputDispatchResult: boolean
      wheelArgs: unknown
      pointerArgs: unknown
      nestedClickArgs: unknown
      scrollArgs: unknown
    }
    listenerOptions: unknown[]
    listenerLifecycle: unknown[]
  }
  var __virtualDomPreventDefaultResult: {
    clickDispatchResult: boolean
    clickDefaultPrevented: boolean
    wheelDispatchResult: boolean
    wheelDefaultPrevented: boolean
    wheelListenerOptions: undefined
  }
  var __virtualDomBroadFormStateResult: {
    checkboxUserState: { checked: unknown; statusText: string }
    checkedValueUpdates: {
      checkboxChecked: unknown
      radioAChecked: unknown
      radioBChecked: unknown
    }
    radioUserState: {
      lightChecked: unknown
      darkChecked: unknown
      statusText: string
    }
    textareaState: {
      activeElementId: string
      value: unknown
      selectionStart: unknown
      selectionEnd: unknown
      scrollTop: number
      statusText: string
    }
    selectPreserve: {
      value: unknown
      optionValues: unknown[]
      firstOptionText: unknown
      statusText: string
    }
    selectRemoval: {
      value: unknown
      selectedIndex: unknown
      optionValues: unknown[]
    }
    inputTypeChange: {
      type: unknown
      value: unknown
      typeAttribute: string | null
    }
    formSubmit: {
      dispatchResult: boolean
      defaultPrevented: boolean
      command: unknown
    }
  }
  var __virtualDomInputStateResult: {
    activeElementId: string
    className: string
    placeholder: unknown
    selectionEnd: unknown
    selectionStart: unknown
    statusText: string
    value: unknown
  }
  var __virtualDomLargeDiffResult: {
    scenarioName: unknown
    patchCount: unknown
    childNodeCount: unknown
    childElementCount: unknown
    firstNodeValue: unknown
    lastNodeValue: unknown
    firstElementClassName: unknown
    lastElementClassName: unknown
    firstElementDataValue: unknown
    lastElementDataValue: unknown
    textContent: unknown
    textContentLength: unknown
    child0: {
      className: unknown
      dataValue: unknown
      nodeType: unknown
      nodeValue: unknown
      textContent: unknown
    }
    child1: {
      className: unknown
      dataValue: unknown
      nodeType: unknown
      nodeValue: unknown
      textContent: unknown
    }
    child4999: {
      className: unknown
      dataValue: unknown
      nodeType: unknown
      nodeValue: unknown
      textContent: unknown
    }
    child5000: {
      className: unknown
      dataValue: unknown
      nodeType: unknown
      nodeValue: unknown
      textContent: unknown
    }
    child5001: {
      className: unknown
      dataValue: unknown
      nodeType: unknown
      nodeValue: unknown
      textContent: unknown
    }
    lastChild: {
      className: unknown
      dataValue: unknown
      nodeType: unknown
      nodeValue: unknown
      textContent: unknown
    }
  }
  var __virtualDomMediaElementsResult: {
    afterUpdate: {
      audio: {
        controls: unknown
        loop: unknown
        muted: unknown
        playbackRate: unknown
        preload: unknown
        volume: unknown
      }
      video: {
        controls: unknown
        loop: unknown
        muted: unknown
        playsInline: unknown
        poster: string | null
        width: string
        height: string
      }
    }
    afterRemoval: {
      audioControls: unknown
      audioLoop: unknown
      videoPlaysInline: unknown
      videoPoster: string | null
      videoWidth: string
      videoHeight: string
      status: string
    }
  }
  var __virtualDomBroadPatchFocusRealisticResult: {
    referenceAndMixedPatchCases: {
      afterInsert: unknown[]
      afterRemove: unknown[]
      referenceConnected: boolean
    }
    reorderAndReplacementCases: {
      afterReorder: { text: string; classes: string[]; nodeTypes: number[] }
      afterElementToText: { text: string; nodeType: number }
      afterTextToElement: { tagName: string; text: string }
    }
    emptyWhitespaceAndNestedRemoval: {
      afterWhitespaceInsert: {
        childCount: number
        nodeValues: (string | null)[]
        text: string
      }
      afterWhitespaceRemove: { childCount: number; text: string }
      nestedRemoval: {
        listText: string
        itemCount: number
        asideExists: boolean
      }
    }
    sequentialDiffsNoStaleListeners: {
      calls: unknown[]
      buttonText: string
      statusText: string
    }
    rememberFocusCases: {
      rootTree: { activeElementId: string; text: unknown }
      nestedTree: { activeElementId: string; text: unknown }
      inputParent: {
        activeElementId: string
        value: unknown
        className: string
        placeholder: unknown
        parentId: string
        viewletText: unknown
      }
    }
    realisticFlows: {
      commandPalette: {
        activeDescendant: string | null
        optionsText: string
        keyCommand: unknown
      }
      fileExplorer: {
        activeElementId: string
        text: string
        selectedClass: string
        oldFileExists: boolean
      }
      searchResults: { value: unknown; count: number; text: string }
      settingsForm: {
        name: unknown
        enabled: unknown
        theme: unknown
        status: string
      }
      editorTabs: {
        labels: string[]
        activeId: string
        focusedId: string
        closedExists: boolean
      }
      notifications: { calls: unknown[]; toastIds: string[]; text: string }
    }
  }
  var __virtualDomPointerTrackCleanupResult: {
    pointerUp: {
      addedListeners: unknown[]
      removedListeners: unknown[]
      commandNames: unknown[]
    }
    lostPointerCapture: {
      addedListeners: unknown[]
      removedListeners: unknown[]
      commandNames: unknown[]
    }
  }
  var __virtualDomPointerTrackingLifecycleResult: {
    commands: unknown[]
    pointerCaptureIds: unknown[]
  }
  var __virtualDomRememberFocusResult: {
    activeElementId: string
    className: string
    height: unknown
    left: unknown
    placeholder: unknown
    statusText: string
    top: unknown
    value: unknown
    width: unknown
  }
  var recyclingResult: {
    reusedElement: boolean
    reusedText: boolean
    clearedText: unknown
    clicks: number
    attributes: unknown
  }
}
