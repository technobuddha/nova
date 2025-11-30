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
 * Eliza TextDestination Plugin for CKEditor.

 *   A CKEditor plugin that uses the CKEditor style system (CKEDITOR.style class)
 *   to encapsolate content in a tag that demarks it's destination:
 *     - HTML output - Goes into the email's HTML representation of the content.
 *     - Plain text output - Goes into the email's Plain text representation of the content.
 *   When in plain text mode, HTML tags are either prevented or just ignored.
 * 
 *   The plugin can work either as inline or block style. The following commands exist based on this:
 *     - HTML in block (called "Sentence" in the UI)
 *         <p destination="html">content</p>
 *     - Plain text in block
 *         <p destination="text">content</p>
 *     - HTML inline (called "Words" in the UI)
 *         <span destination="html">content</span>
 *     - HTML in block
 *         <span destination="text">content</span>
 *
 *   A final option is listed to allow the user to strip out the destination attribute, converting
 *   the tag to use in both html and plain text.

 * UI is only a dropdown with the options. There is no dialog box.

 */


'use strict';

CKEDITOR.plugins.add( 'elizatextdestination', {
	requires: 'richcombo',
	// jscs:disable maximumLineLength
	lang: 'en', // %REMOVE_LINE_CORE%
	// jscs:enable maximumLineLength
	init: function( editor ) {
		if ( editor.blockless )
			return;

		var config = editor.config;
		var lang = editor.lang.elizatextdestination;

		var styleDefinitions = {
			'blockhtml': {
				name: lang.blockHtmlName,
				element: 'p',
				attributes: {
					'destination': 'html'
				}
			},
			'blocktext': {
				name: lang.blockTextName,
				element: 'p',
				attributes: {
					'destination': 'text'
				}
			},
			'inlinehtml': {
				name: lang.inlineHtmlName,
				element: 'span',
				attributes: {
					'destination': 'html'
				}
			},
			'inlinetext': {
				name: lang.inlineTextName,
				element: 'span',
				attributes: {
					'destination': 'text'
				}
			}
		};

		// Create style objects for all defined styles.
		var styles = {};
		for (var id in styleDefinitions) {
			styles[id] = new CKEDITOR.style(styleDefinitions[id]);
		}



		editor.ui.addRichCombo( 'ElizaTextDestination', {
			label: lang.label,
			title: lang.panelTitle,

			panel: {
				css: [ CKEDITOR.skin.getPath( 'editor' ) ].concat( config.contentsCss ),
				multiSelect: false,
				attributes: { 'aria-label': lang.panelTitle }
			},

			init: function() {
				this.startGroup( lang.panelTitle );

				for ( var id in styleDefinitions ) 
				{
					var item = styleDefinitions[id];

					// Add the tag entry to the panel list.
					this.add( id, item.name, item.name);	// `<${item.element}>${item.name}</${item.element}>`
				}
				this.add("remove", "Both Html and Text", "Both Html and Text");
			},

			/**
			 * Applies the style, removing inner styles if available.
			 * @param {} value 
			 * @returns {} 
			 */
			onClick: function( value ) {
				editor.focus();
				editor.fire( 'saveSnapshot' );
				var elementPath = editor.elementPath();

				if (value !== "remove")
				{
					var def = styleDefinitions[value];
					var style = styles[value];
					var toApply = !style.checkActive(elementPath, editor);
					var forBlock = (value === 'blockhtml') || (value === 'blocktext');

					for (var i = 0; i < elementPath.elements.length; i++)
					{
						var el = elementPath.elements[i]; // this is a CKEditor object
						if (el.hasAttribute('destination'))
						{
// ReSharper disable once CoercedEqualsUsing
							if ((el.getAttribute('destination') != def.attributes.destination) ||
								(!forBlock && (el.getName() !== 'span'))
								)	
							{
								//!! CONSIDER error message shown
								return;
							}
						}
					}
					// the above doesn't handle when the selection crosses over the left edge. This does

					var domEl = null;
					var sel = editor.getSelectedHtml();
// ReSharper disable once DuplicatingLocalDeclaration
					for (var i = 0; i < sel.$.children.length; i++)
					{
						domEl = sel.$.children[i]; // this is DOM object
// ReSharper disable once CoercedEqualsUsing
						if ($(domEl).attr('destination') != '')
// ReSharper disable once CoercedEqualsUsing
							if ($(domEl).attr('destination') != def.attributes.destination)
							//!! CONSIDER error message shown
								return;
					}

					// visually show what will be changed by selecting the block
					if (forBlock)
					{
						editor.getSelection().selectElement(elementPath.block);
						// if applying at a block level, clear out any existing styles within the block container
						if (toApply)
						{
							for (var id in styles)
								editor['removeStyle'](styles[id]);
						}
					}

					editor[toApply ? 'applyStyle' : 'removeStyle'](style);
				} 
				else
				{
					editor.getSelection().selectElement(elementPath.elements.length > 0 ? elementPath.elements[0] : elementPath.block);
					for (var id in styles)
					{
						if (styles[id].checkActive(elementPath, editor))
							editor['removeStyle'](styles[id]);
					}
				}


				// Save the undo snapshot after all changes are affected. (#4899)
				setTimeout( function() {
					editor.fire( 'saveSnapshot' );
				}, 0 );
			},

			/**
			 * Ensures that the dropdown's current value reflects the selection.
			 * @returns {} 
			 */
			onRender: function() {
				editor.on( 'selectionChange', function( ev ) {
					var shownInDropDown = this.getValue(),
						elementPath = ev.data.path;

					this.refresh();

					for ( var id in styles ) {
						if ( styles[ id ].checkActive( elementPath, editor ) ) {
							if ( id !== shownInDropDown )
								this.setValue( id,  styleDefinitions[id].name);
							return;
						}
					}

					// If no styles match, just empty it.
					this.setValue( '' );

				}, this );
			},

			onOpen: function() {
				this.showAll();
			},
			refresh: function () { }

		} );
	}
} );
