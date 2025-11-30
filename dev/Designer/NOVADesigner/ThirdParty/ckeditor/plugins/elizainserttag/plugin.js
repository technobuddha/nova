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

 *   A CKEditor plugin inserts a tag at the insertion point or wraps a tag around a selection.
     CKEditor imposes limits on what tags can belong inside others, following HTML standards. For example,
	 block tags cannot go inside of <P> but always can go inside of <DIV>. If you force the issue of <DIV> inside
	 of a <P>, CKEDITOR reformats this <P><DIV>content</DIV></P> to this: <P>&nbsp;</P><DIV>content</DIV><P>&nbsp;</P>.
	 This uses ICKEditorTag classes to identify valid tag names.

	 As a rule, when there is a selection, the start and end of that selection must be in the same HTML node.
 */


'use strict';
CKEDITOR.plugins.add( 'elizainserttag', {
	requires: 'richcombo',
	lang: 'en',
	init: function( editor ) {
		var config = editor.config,
			lang = editor.lang.elizainserttag,
			pluginThis = this,
			tagMapForInsert = {},	// key is a pair of tag names [parentTag]_[childTag]; value is an array of strings for the supported tag names.
			tagMapForWrap = {};	// key is a pair of tag names [parentTag]_[childTag]; value is an array of strings for the supported tag names.
		var tagsCurrentlyShown = [];


		editor.addCommand('elizainserttag', //eslint-disable-line no-unused-vars
		{
			exec: function(myeditor, newTagName)	//eslint-disable-line no-unused-vars
			{
				myeditor.execCommand('enableelizashowblocks');

				var elementToEdit = CKEditorUtilities.ResolveSelection(myeditor);
				if (elementToEdit)
				{
					var cket = CKEditorUtilities.GetCKEditorTag(newTagName);
					cket.StartInsertOrWrap(newTagName, new CKEditorUtilities.CKEditorElementContext(elementToEdit, myeditor));
				}
			},
			canUndo: true,	
			readOnly: false,
			editorFocus: true,
			contextSensitive: true,
			startDisabled: false,
		});

		editor.ui.addRichCombo( 'ElizaInsertTag', {
			label: lang.label,
			title: lang.panelTitle,
			allowedContent: [],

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
			// add all tags now and hide those we don't use later because the plugin lacks support of so many things!

				tagsCurrentlyShown = [];
				var list = HTMLTags.GetAllTagNames();
				for ( var i = 0; i < list.length; i++) {
					var tagName = list[i];
					var label = tagName;// lang[ 'tag_' + tagName ];

					// Add the tag entry to the panel list.
					this.add( tagName, label, label );
//					this.add( tag, styles[ tag ].buildPreview( label ), label );
					tagsCurrentlyShown.push(tagName);
				}
				this.commit();
			},

			onClick: function( tagName ) {
				editor.focus();
				editor.execCommand('elizainserttag', tagName);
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
				var parentElement = CKEditorUtilities.ResolveSelection(editor);
				var childTagNames = this.onGatherTagInfo(parentElement);
				if (childTagNames)
				{
					for (var i = 0; i < tagsCurrentlyShown.length; i++)
						this.hideItem(tagsCurrentlyShown[i]);
					tagsCurrentlyShown = [];

					for (var j = 0; j < childTagNames.length; j++)
					{
						var tagName = childTagNames[j];
					//	this.showItem(tagName);	//!!! DOES NOT EXIST, so there's this HACK
						var internalList = this._.list;
						var doc = this.document;
						internalList.element.getDocument().getById( internalList._.items[ tagName ] ).setStyle( 'display', '' );
						tagsCurrentlyShown.push(tagName);
					}

				}
/*
				if (tagName && parentElement)
				{
					var sel = editor.getSelection();
					if (!sel) return;
					var ranges = sel.getRanges();
					if (!ranges || ranges.length !== 1) return;
					var doInsert = ranges[0].collapsed;
					var map = doInsert ? tagMapForInsert : tagMapForWrap;
					if (parentElement)
					{
						var parentTagName = parentElement.getName();
						if (parentTagName !== lastGroupShown)
						{
							for (var i = 0; i < tagsCurrentlyShown.length; i++)
								this.hideItem(tagsCurrentlyShown[i]);
							tagsCurrentlyShown = [];
						}
						if (map[tagName] === undefined)
						{
							var list = doInsert ? 
								HTMLTags.GetInsertableHtmlTags(parentTagName) :
								HTMLTags.GetWrappableHtmlTags(parentTagName);
							map[tagName] = [];
							for (var item in list)
							{
								map[tagName].push(item.TagName);
							}
						}
						for (var j = 0; j < map[tagName].length; j++)
						{
							var tagName = map[tagName][j];
						//	this.showItem(tagName);	// DOES NOT EXIST, so...
							this.element.getDocument().getById( this._.items[ tagName ] ).setStyle( 'display', '' );
							tagsCurrentlyShown.push(tagName);
						}
					}
				}
*/
			},

			refresh: function() {
				var parentElement = CKEditorUtilities.ResolveSelection(editor);
				var childTagNames = this.onGatherTagInfo(parentElement);
				var supported = childTagNames && childTagNames.length;
				this.setState( supported ? CKEDITOR.TRISTATE_OFF : CKEDITOR.TRISTATE_DISABLED );
				var label = lang.label;
				if (supported)
				{
					var ranges = editor.getSelection().getRanges();
					if (ranges.length && !ranges[0].collapsed)
						label = lang.labelWrap;
				}
				this.label = label;
				this.setValue('', '');
			},

			/**
			Returns the list of tagNames that can be children of the parent.
			If null, there is no selection or ability to determine the details.
			Otherwise it is a list based on whether the range indicates to insert or wrap.
			*/
			onGatherTagInfo: function(parentElement) {
				if ( parentElement)
				{
					var sel = editor.getSelection();
					if (!sel) return null;
					var ranges = sel.getRanges();
					if (!ranges || ranges.length !== 1) return null;
					var range = ranges[0];
					var doInsert = range.collapsed;
					//if (!doInsert)
					//	if (!range.startContainer.$ ||  !range.endContainer.$ ||
					//	(range.startContainer.$.parentNode !== range.endContainer.$.parentNode))
					//		return null;

					var map = doInsert ? tagMapForInsert : tagMapForWrap;
					var tagName = parentElement.getName();
					var elementPath = new CKEDITOR.dom.elementPath(parentElement);
					var blockTagName = (elementPath && elementPath.block) ? elementPath.block.getName() : '';
					var pairName = blockTagName + '_' + tagName;
					if (map[pairName] === undefined)
					{
						var list = doInsert ? 
							HTMLTags.GetInsertableHtmlTags(tagName, blockTagName) :
							HTMLTags.GetWrappableHtmlTags(tagName, blockTagName);
						map[pairName] = [];
						for (var i = 0; i < list.length; i++)
						{
							map[pairName].push(list[i].TagName);
						}
					}

					return map[pairName];
					
				}
				else
					return null;
			},
		} );

	},

} );


