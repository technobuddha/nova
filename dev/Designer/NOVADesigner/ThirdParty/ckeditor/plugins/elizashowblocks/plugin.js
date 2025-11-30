/* eslint no-var:0 */
/* eslint no-undef:0 */
/* eslint eqeqeq:0 */
/* eslint no-use-before-define:0 */
/* eslint no-unused-expressions:0 */
/* eslint guard-for-in:0 */
/* eslint no-script-url:0 */
/* eslint no-unused-vars:0 */
/* eslint one-var-declaration-per-line:0 */
/* eslint one-var:0 */
/* eslint computed-property-spacing:0 */
/* eslint no-negated-condition:0 */
/* eslint no-trailing-spaces:0 */

/**
 * @license Copyright (c) 2003-2017, CKSource - Frederico Knabben. All rights reserved.
 * For licensing, see LICENSE.md or http://ckeditor.com/license
 */

/**
 * Eliza Link Plugin for CKEditor adapted from the native "showblocks" plugin included with CKEditor.

 *   A CKEditor plugin that displays a box and html tag name around several block tags,
     without including any widget content or other non-editable content.

	 Continues to use the techniques from the native showblocks plugin.
	 Changes made to the original:
	 * Includes a customized list of tag names, including center, ul, li, and ol.
	 * Ignores widget containers.
	 * CSS renamed to avoid conflicts with native
	 * State starts active
	 * State is preserved in cookie per module ID
 */


( function() {
	'use strict';

	var commandDefinition = {
		readOnly: 1,
		preserveState: true,
		editorFocus: false,

		exec: function( editor ) {
			this.toggleState();
			this.refresh( editor );
			if (editor.ModuleId)
			{
				Cookies.add('ModuleId_' + editor.ModuleId, this.state);
			}
		},

		refresh: function( editor ) {
			if ( editor.document ) {
				// Show blocks turns inactive after editor loses focus when in inline.
				var showBlocks = ( this.state == CKEDITOR.TRISTATE_ON && ( editor.elementMode != CKEDITOR.ELEMENT_MODE_INLINE || editor.focusManager.hasFocus ) );

				var funcName = showBlocks ? 'attachClass' : 'removeClass';
				editor.editable()[ funcName ]( 'cke_eliza_show_blocks' );
			}
		}
	};

	CKEDITOR.plugins.add( 'elizashowblocks', {
		lang: 'en',
		icons: 'elizashowblocks,elizashowblocks-rtl', 
		hidpi: true, 
		onLoad: function() {
			var tags = [ 'p', 'div', 'table', 'pre', 'address', 'blockquote', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'center', 'section' ],	// note: Section isn't used in emails, but is here to demo some nesting behaviors
				cssStd, cssImg, cssLtr, cssRtl,
				path = CKEDITOR.getUrl( this.path ),
				notDisabled = ':not([contenteditable=false]):not(.cke_eliza_show_blocks_off):not(.cke_widget_element):not(.cke_widget_editable):not(.cke_widget_wrapper):not(cke_widget_block)',
				tag, trailing;

			cssStd = cssImg = cssLtr = cssRtl = '';

			while ( ( tag = tags.pop() ) ) {
				trailing = tags.length ? ',' : '';

				cssStd += '.cke_eliza_show_blocks ' + tag + notDisabled + trailing;
				cssLtr += '.cke_eliza_show_blocks.cke_contents_ltr ' + tag + notDisabled + trailing;
				cssRtl += '.cke_eliza_show_blocks.cke_contents_rtl ' + tag + notDisabled + trailing;
				cssImg += '.cke_eliza_show_blocks ' + tag + notDisabled + '{' +
					'background-image:url(' + CKEDITOR.getUrl( path + 'images/block_' + tag + '.png' ) + ')' +
				'}';
			}

			// .cke_eliza_show_blocks p { ... }
			cssStd += '{' +
				'background-repeat:no-repeat;' +
				'border:1px dotted gray;' +
				'padding-top:8px' +
			'}';

			// .cke_eliza_show_blocks.cke_contents_ltr p { ... }
			cssLtr += '{' +
				'background-position:top left;' +
				'padding-left:8px' +
			'}';

			// .cke_eliza_show_blocks.cke_contents_rtl p { ... }
			cssRtl += '{' +
				'background-position:top right;' +
				'padding-right:8px' +
			'}';

			CKEDITOR.addCss( cssStd.concat( cssImg, cssLtr, cssRtl ) );

		},
		init: function( editor ) {
			if ( editor.blockless )
				return;

			var command = editor.addCommand( 'elizashowblocks', commandDefinition );
			command.canUndo = false;

			var initialState = Cookies.get('ModuleId_' + editor.ModuleId);
			if (_.isNil(initialState))
				initialState = CKEDITOR.TRISTATE_ON;
			command.setState( initialState );

			editor.ui.addButton && editor.ui.addButton( 'ElizaShowBlocks', {
				label: editor.lang.elizashowblocks.toolbar,
				command: 'elizashowblocks',
				toolbar: 'tools,20'
			} );

			// Refresh the command on setData.
			editor.on( 'mode', function() {
				if ( command.state != CKEDITOR.TRISTATE_DISABLED )
					command.refresh( editor );
			} );

			// Refresh the command on focus/blur in inline.
			if ( editor.elementMode == CKEDITOR.ELEMENT_MODE_INLINE ) {
				editor.on( 'focus', onFocusBlur );
				editor.on( 'blur', onFocusBlur );
			}

			// Refresh the command on setData.
			editor.on( 'contentDom', function() {
				if ( command.state != CKEDITOR.TRISTATE_DISABLED )
					command.refresh( editor );
			} );

			function onFocusBlur() {
				command.refresh( editor );
			}

			var enableCmd = editor.addCommand('enableelizashowblocks', { 
				exec: function(myeditor)	//eslint-disable-line no-unused-vars
				{
					command.setState( CKEDITOR.TRISTATE_ON );
					command.refresh(myeditor);
					if (myeditor.ModuleId)
					{
						Cookies.add('ModuleId_' + myeditor.ModuleId, this.state);
					}
				}
			});

		}
	} );
} )();

/**
 * Whether to automaticaly enable the show block" command when the editor loads.
 *
 *		config.startupOutlineBlocks = true;
 *
 * @cfg {Boolean} [startupOutlineBlocks=false]
 * @member CKEDITOR.config
 */
