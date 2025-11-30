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

 *   A CKEditor plugin that shows the current tag's name and allows switching that tag to a limited list of alternatives.
 */


'use strict';
CKEDITOR.plugins.add( 'elizachangetag', {
	requires: 'richcombo',
	lang: 'en',
	init: function( editor ) {
		var config = editor.config,
			lang = editor.lang.elizachangetag;

		/**
		 * Variation of the same named function style.js.
		 * The original could not be guaranteed to replace the tagName of the actual tag.
		 * For certain tags, like 'section', it would insert a new child tag with the requested tag.
		 * Our goal is to create a new element with the new tag, but all of the same attributes
		 * and inner content.
		 * @param {} newStyle 
		 * @param {} elementPath 
		 * @returns {} 
		 */
		function applyStyle( newStyle, elementPath )
		{
			var nonWhitespaces = CKEDITOR.dom.walker.whitespaces(1);

			// removeNoAttribsElement lifted from the style.js file. They are hidden within the style class.
			// If the element has no more attributes, remove it.
			function removeNoAttribsElement( element, forceRemove ) {
				// If no more attributes remained in the element, remove it,
				// leaving its children.
				if ( !element.hasAttributes() || forceRemove ) {
					if ( CKEDITOR.dtd.$block[ element.getName() ] ) {
						var previous = element.getPrevious( nonWhitespaces ),
							next = element.getNext( nonWhitespaces );

						if ( previous && ( previous.type === CKEDITOR.NODE_TEXT || !previous.isBlockBoundary( { br: 1 } ) ) )
							element.append( 'br', 1 );
						if ( next && ( next.type === CKEDITOR.NODE_TEXT || !next.isBlockBoundary( { br: 1 } ) ) )
							element.append( 'br' );

						element.remove( true );
					} else {
						// Removing elements may open points where merging is possible,
						// so let's cache the first and last nodes for later checking.
						var firstChild = element.getFirst();
						var lastChild = element.getLast();

						element.remove( true );

						if ( firstChild ) {
							// Check the cached nodes for merging.
							firstChild.type === CKEDITOR.NODE_ELEMENT && firstChild.mergeSiblings();

							if ( lastChild && !firstChild.equals( lastChild ) && lastChild.type === CKEDITOR.NODE_ELEMENT )
								lastChild.mergeSiblings();
						}

					}
				}
			}
			// getElement lifted from the style.js file. They are hidden within the style class.
			function getElement( /* newStyle, */ targetDocument, element ) {
				var el,
					elementName = newStyle.element;

				// The "*" element name will always be a span for this function.
				if ( elementName === '*' )
					elementName = 'span';

				// Create the element.
				el = new CKEDITOR.dom.element( elementName, targetDocument );

				// #6226: attributes should be copied before the new ones are applied
				if ( element )
					element.copyAttributes( el );

				el = setupElement( el, newStyle );

				// Avoid ID duplication.
				if ( targetDocument.getCustomData( 'doc_processing_style' ) && el.hasAttribute( 'id' ) )
					el.removeAttribute( 'id' );
				else
					targetDocument.setCustomData( 'doc_processing_style', 1 );

				return el;
			}

			// setupElement lifted from the style.js file. They are hidden within the style class.
			function setupElement( el /*, newStyle */ ) {
				var def = newStyle._.definition,
					attributes = def.attributes,
					styles = CKEDITOR.style.getStyleText( def );

				// Assign all defined attributes.
				if ( attributes ) {
					for ( var att in attributes )
						el.setAttribute( att, attributes[ att ] );
				}

				// Assign all defined styles.
				if ( styles )
					el.setAttribute( 'style', styles );

				return el;
			}

			// replaceBlock is lifted from the style.js file. They are hidden within the style class.
			// Replace the original block with new one, with special treatment
			// for <pre> blocks to make sure content format is well preserved, and merging/splitting adjacent
			// when necessary. (#3188)
			function replaceBlock( block, newBlock ) {
				// Block is to be removed, create a temp element to
				// save contents.
				var removeBlock = !newBlock;
				if ( removeBlock ) {
					newBlock = block.getDocument().createElement( 'div' );
					block.copyAttributes( newBlock );
				}
/* OMITTED because we don't support pre and didn't want to carry over the additional functions it needs
				var newBlockIsPre = newBlock && newBlock.is( 'pre' ),
					blockIsPre = block.is( 'pre' ),
					isToPre = newBlockIsPre && !blockIsPre,
					isFromPre = !newBlockIsPre && blockIsPre;

				if ( isToPre )
					newBlock = toPre( block, newBlock );
				else if ( isFromPre )
				// Split big <pre> into pieces before start to convert.
					newBlock = fromPres( removeBlock ? [ block.getHtml() ] : splitIntoPres( block ), newBlock );
				else
*/
					block.moveChildren( newBlock );

				newBlock.replace( block );
/* OMITTED because we don't support pre and didn't want to carry over the additional functions it needs
				if ( newBlockIsPre ) {
					// Merge previous <pre> blocks.
					mergePre( newBlock );
				} else 
*/				
				if ( removeBlock ) {
					removeNoAttribsElement( newBlock );
				}
			}

			var block = elementPath.block || elementPath.blockLimit;
			if (block && !block.isReadOnly())
			{
				var sel = editor.getSelection();
				var ranges = sel.getRanges();

				var iterator = ranges.createIterator();
				if (newStyle._.enterMode)
					iterator.enlargeBr = (newStyle._.enterMode !== CKEDITOR.ENTER_BR);
				var range;
				if ((range = iterator.getNextRange())) // only the first
				{
					var bookmark = range.createBookmark(true);

					// create a new element based on the current. This is how to switch tags
					var newBlock = getElement(/* newStyle, */ range.document, block);
					// replace one element for another
					replaceBlock(block, newBlock);

					range.moveToBookmark(bookmark);
					sel.selectRanges([range]);
				}
			}
		}


		/* The official list of styles to show */
		var stylestemplate = {
			p: { element: 'p' },
			div: { element: 'div' },
			center: { element: 'center', type: CKEDITOR.STYLE_BLOCK }, // type applied because 'center' is registered elsewhere to work inline.
			h1: { element: 'h1' },
			h2: { element: 'h2' },
			h3: { element: 'h3' },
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


		editor.ui.addRichCombo( 'ElizaChangeTag', {
			label: lang.label,
			title: lang.panelTitle,
			allowedContent: allowedContent,

			panel: {
				css: [ CKEDITOR.skin.getPath( 'editor' ) ].concat( config.contentsCss ),
				multiSelect: false,
				attributes: {
					'aria-label': lang.panelTitle,
					'toolid' : 'elizachangetag'	// used to get css specific to this tool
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
					
				editor.execCommand('enableelizashowblocks');

				editor.fire( 'saveSnapshot' );

				var style = styles[ value ],
					elementPath = editor.elementPath();

				applyStyle(style, elementPath);

//				editor[ style.checkActive( elementPath, editor ) ? 'removeStyle' : 'applyStyle' ]( style );

				// Save the undo snapshot after all changes are affected. (#4899)
				setTimeout( function() {
					editor.fire( 'saveSnapshot' );
				}, 0 );
			},

			onRender: function() {
				editor.on( 'selectionChange', function( ev ) {
				// always shows the current tag, even if its not in the dropdown
					var elementPath = editor.elementPath();
					var tagName = '';
					if (elementPath.elements.length > 0)
						tagName = elementPath.elements[0].$.nodeName.toLowerCase();
					var tagLabel = tagName;
					if (styles[tagName] === undefined)
						tagName = '';
					this.setValue(tagName, tagLabel);
				}, this );
			},

			onOpen: function() {
				this.showAll();
			},

			refresh: function() {
				var elementPath = editor.elementPath();

				if ( !elementPath )
						return;

				// Check if element path contains 'p' element.
				if ( !elementPath.isContextFor( 'p' ) ) {
					this.setState( CKEDITOR.TRISTATE_DISABLED );
					return;
				}

				// Check if there is any available style.
				for ( var name in styles ) {
					if ( editor.activeFilter.check( styles[ name ] ) )
						return;
				}
				this.setState( CKEDITOR.TRISTATE_DISABLED );
			}
		} );
	}
} );


