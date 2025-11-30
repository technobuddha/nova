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
 * Eliza Link Plugin for CKEditor adapted from the native "Format" plugin included with CKEditor.

 *   A CKEditor plugin inserts a block tag at the insertion point or wraps a block tag around a selection.
     CKEditor imposes limits on what tags can belong inside others, following HTML standards. For example,
	 block tags cannot go inside of <P> but always can go inside of <DIV>. If you force the issue of <DIV> inside
	 of a <P>, CKEDITOR reformats this <P><DIV>content</DIV></P> to this: <P>&nbsp;</P><DIV>content</DIV><P>&nbsp;</P>.
	 As a result, this limits the tags that supported inserting those CENTER and those in CKEDITOR.dtd.$blockLimit.

	 As a rule, when there is a selection, the start and end of that selection must be in the same HTML node.
 */


'use strict';
CKEDITOR.plugins.add( 'elizainserttag', {
	requires: 'richcombo',
	lang: 'en',
	init: function( editor ) {
		var config = editor.config,
			lang = editor.lang.elizainserttag,
			pluginThis = this;


		/* The official list of styles to show */
		/* All use type: CKEDITOR.STYLE_INLINE to coerce applyStyle into inserting always. */
		var stylestemplate = {
			p: { element: 'p', type: CKEDITOR.STYLE_INLINE },
			div: { element: 'div', type: CKEDITOR.STYLE_INLINE },
			//ul: { element: 'ul', type: CKEDITOR.STYLE_INLINE }, // needs to generate ul + li
			//ol: { element: 'ol', type: CKEDITOR.STYLE_INLINE },  // needs to generate ol + li
			center: { element: 'center', type: CKEDITOR.STYLE_INLINE },
			h1: { element: 'h1', type: CKEDITOR.STYLE_INLINE },
			h2: { element: 'h2', type: CKEDITOR.STYLE_INLINE },
			h3: { element: 'h3', type: CKEDITOR.STYLE_INLINE },
		};

		// Create style objects for all defined styles.
		var styles = {};

		var allowedContent = [];
		for ( var t in stylestemplate ) {
			var s = new CKEDITOR.style( stylestemplate[t] );
			if ( !editor.filter.customConfig || editor.filter.check( s ) ) {
				styles[ t ] = s;
				styles[ t ]._.enterMode = editor.config.enterMode;
				allowedContent.push( s );
			}
		}

		// Returns true if the elementPath is a block tag that supports child block tags.
		// <p> does not. When false, disable the button and prevent the command action
		function parentSupportsThisTag(elementPath)
		{
			if (editor.readOnly)
				return false;
			var sel = editor.getSelection();
			if (!sel)
				return false;
			var ranges = sel.getRanges();
			if ((ranges.length === 1) &&	// start and end must be in the same tag.
				ranges[0].startContainer.$ && 
				ranges[0].endContainer.$ && 
				(ranges[0].startContainer.$.parentNode === ranges[0].endContainer.$.parentNode))
				if (elementPath && elementPath.elements.length)
				{
					var block = elementPath.block ? elementPath.block : elementPath.blockLimit;
					var tag = block.$.tagName.toLowerCase();
					switch (tag)
					{
						case 'center':
							return true;
						default:
							return CKEDITOR.dtd.$blockLimit[tag] !== undefined;
					}
				}

/* WISHFUL THINKING
			if (elementPath && elementPath.elements.length)
			{
				if ((elementPath.block && elementPath.block.$.tagName === 'CENTER'))
					return true;
				if (elementPath.blockLimit && elementPath.blockLimit.$ && (elementPath.blockLimit.$.tagName !== 'BODY'))
					return true;
			}
*/
			return false;
		}


		editor.ui.addRichCombo( 'ElizaInsertTag', {
			label: lang.label,
			title: lang.panelTitle,
			allowedContent: allowedContent,

			panel: {
				css: [ CKEDITOR.skin.getPath( 'editor' ) ].concat( config.contentsCss ),
				multiSelect: false,
				attributes: {
					'aria-label': lang.panelTitle,
					'toolid' : 'elizainserttag'	// used to get css specific to this tool
				}
			},

			init: function() {
				this.startGroup( lang.panelTitle );

				for ( var tag in styles ) {
					var label = lang[ 'tag_' + tag ];

					// Add the tag entry to the panel list.
					this.add( tag, label, label );
//					this.add( tag, styles[ tag ].buildPreview( label ), label );
				}

			},

			onClick: function( value ) {
				editor.focus();

				var style = styles[ value ],
					elementPath = editor.elementPath();
				if (parentSupportsThisTag(elementPath))
				{
					editor.execCommand('enableelizashowblocks');

				// PENDING: Append if the insertion point is at the last position of the tag's content
					editor.fire( 'saveSnapshot' );
					editor[ 'applyStyle' ]( style );

					// Save the undo snapshot after all changes are affected. (#4899)
					setTimeout( function() {
						editor.fire( 'saveSnapshot' );
					}, 0 );
					
				}
			},

			// disable until there is an insertion point, not a range, inside of another block tag
			onRender: function() {
			// selectionChange is not ideal. It only gets fired when the elementPath containing the start of the range changes.
			// So selecting a region within an elementPath may have no impact.
			// Therefore refresh uses a hack: a timer to update itself via our custom pulse function
				var self = this;
				editor.on( 'selectionChange', function( ev ) {
					self.refresh();
				}, self );

				editor.on('pulse', function()
				{
					self.refresh();
				}, self);

			},

			onOpen: function() {
				this.showAll();
			},

			refresh: function() {
				var elementPath = editor.elementPath();
				var supported = parentSupportsThisTag(elementPath);
				this.setState( supported ? CKEDITOR.TRISTATE_OFF : CKEDITOR.TRISTATE_DISABLED );
				var label = lang.label;
				if (supported)
				{
					var ranges = editor.getSelection().getRanges();
					if (ranges.length && ranges[0].startOffset !== ranges[0].endOffset)
						label = lang.labelWrap;
				}
				this.label = label;
				this.setValue('', '');
			}
		} );

	},

} );


