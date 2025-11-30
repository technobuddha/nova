namespace Widget.TranslationPane
{
	const columnWidth = 180;

	export interface Options	extends Widget.Pane.Options
	{
	}

	export interface Widget		extends Widget.Pane.Widget
	{
		options:						Options;
	}

	$.widget
	(	'eliza.translationPane',
		$.eliza.pane,
		{
			//#region options
			options:
			<Options>
			{
				title:				'Translations',
				unresolvedWarnings:	true,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();

				/*
				 *	Build a list of all semantics, by combining the semantics from all languages and all outreach types using only YES NO grammars
				 */
				var systemSemantics =
				_.uniq
				(	_.map
					(	_.flatten
						(	_.map
							(	_.filter
								(	_.flatten
									(	_.flatten
										(	_.map
											(	_.values(Grammars.semantics),
												(m) => _.values(m)
											)
										)
									),
									(g) => (g as string).includes("YES NO")
								),
								(s) => _.split((s as string), String.space)
							)
						),
						(s) => s.toLowerCase().replace(/_/g, String.space)
					)
				);

				/*
				 *	Combining system semantics with phrases already translated, and the standard list of phrases that need translation.
				 */
				var semantics =
				_.sortBy
				(	_.uniq
					(	_.concat
						(	systemSemantics,
							_.flatten
							(	_.map
								(	Languages.data,
									(l) => _.keys(l.Translations)
								)
							),
							Languages.standardPhrases
						)
					)
				)

				/*
				 *	Build a map of the translations for each semantic
				 */
				var translations	= _.fromPairs
				(	_.map
					(	semantics,
						(s) =>
						[
							s,
							_.fromPairs
							(	_.map
								(	Languages.data,
									(l) =>
									[
										l.Code,
										_.defaultTo(l.Translations[s], String.empty)
									]
								)
							)
						]
					)
				);

				/*
				 * Build an array of language codes, in alphabetical order, except 'English' is put at the front of the list
				 */
				var languages	= _.concat
				(	['en'],
					_.map
					(	_.sortBy
						(	_.filter
							(	Languages.data,
								(l) => l.Code != 'en'
							),
							(l) => l.Name
						),
						(l) => l.Code
					)
				);

				//#region form
				element
				.addClass('translationPane')
				.on('sized', () => element.find('.scroll').css({ 'width': element.closest('section').width(), 'height': element.height(), 'max-width': element.closest('section').width(), 'max-height': element.height()}))
				.append
				(	$('<div class="scroll">')
					.append
					(	UI.Form.create
						(
							{
								labelWidth:		0,
								columnWidth:	columnWidth * (languages.length + 1),
								rows:
								[
									{
										columns:
										[
											UI.Field.collection
											(	translations,
												{
													name:			'translations',
													columnHeading:	_.concat( [ 'Phrase' ], _.map(languages, (l) => Languages.get(l).Name)),
													columnWidth:	_.concat([ columnWidth ], _.map(languages, () => columnWidth)),
													populate:		function(index, value)
													{
														if(_.isNil(value))
														{
													return	{
																columns:
																_.concat
																(	[
																		UI.Field.text
																		(	String.empty,
																			{
																				name:			'semantic',
																				title:			'Phrase',
																				placeholder:	'Phrase',
																				required:		true,
																				noDuplicates:	true,
																				readonly:		false,
																				validator:		(value) => value.val() != value.val().toLowerCase() ? 'Please enter the phrase as lower case only' : null,
																				change:			function() { $(this).closest('tr').find('input:not([name=semantic])').attr('placeholder', $(this).val()) }
																			}
																		)
																	],
																	_.map
																	(	languages,
																		(l) =>
																		UI.Field.text
																		(	String.empty,
																			{
																				name:			`translation-${l}`,
																				label:			'Translation',
																				title:			'Translation',
																				validator:		(c) => c.val() != c.val().toLowerCase() ? 'Please enter the phrase as lower case only' : null,
																			}
																		)
																	)
																),
															}
														}
														else
														{
													return	{
																columns:
																_.concat
																(	[
																		UI.Field.text
																		(	index,
																			{
																				name:			'semantic',
																				title:			'Phrase',
																				required:		true,
																				noDuplicates:	true,
																				readonly:		true,
																			}
																		)
																	],
																	_.map
																	(	languages,
																		(l) =>
																		UI.Field.text
																		(	value[l],
																			{
																				name:			`translation-${l}`,
																				label:			'Translation',
																				title:			'Translation',
																				placeholder:	index,
																				validator:		(value) => value.val() != value.val().toLowerCase() ? 'Please enter the translation as lower case only' : null,
																			}
																		)
																	)
																),
																allowDel:	!(systemSemantics.includes(index) || Languages.standardPhrases.includes(index))
															}
														};
													},
													fetch:			function(rows)
													{
														return _.fromPairs
														(	_.map
															(	rows,
																(row) =>
																[
																	$(row).find('[name=semantic]').val(),
																	_.fromPairs(_.map(languages, (l) => [ l, $(row).find(`[name=translation-${l}]`).val() ]))
																]
															)
														);
													},
													onAdd:			function() { widget._setOption('dirty', true); },
													onDel:			function() { widget._setOption('dirty', true); }
												}
											)
										]
									}
								]
							}
						)
					)
				)
				;
				//#endregion
			},
			//#endregion
			//#region override(pane) _createToolbar
			_createToolbar:			function(): Array<Tools.Item>
			{
				let widget	= this;
				let element	= widget.element;

		return	[
					new Tools.Button
					(
						{
							className:	'save',
							icon:		'eliza-icon-upload',
							label:		'Save',
							onClick:	() => { widget.save();										},
							enabled:	() => { return element.find('[errorID]').length === 0;		}
						}
					)
				];
			},
			//#endregion
			//#region override(pane) _save
			/*
			 *	@description			Implement the save to server functionality
			 */
			_save:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred(function(defer)
				{
					widget._super()
					.done
					(	function()
						{
							var translations	= element.find('[name=translations]').val()	as StringDictionary<StringDictionary<string>>;
							var languages		= _.fromPairs(_.map(_.map(Languages.data, (l) => new Languages.Language(_.extend(l, { Translations: {} }))), (l) => [ l.Code, l ]));

							_.each
							(	translations,
								function(translate, semantic)
								{
									_.each
									(	translate,
										function(translation, language)
										{
											if(!Object.isNullUndefinedOrWhitespace(translation))
												languages[language].Translations[semantic] = translation;
										}
									)
								}
							);

							Languages.Service.save(_.values(languages))
							.done
							(	function()
								{
									widget._setOption('dirty', false);
									defer.resolve();
								}
							)
							;
						}
					)
					.fail(defer.reject)
					;
				}).promise();
			},
			//#endregion
			//#region override(pane) friendlyName
			friendlyName:				function()
			{
				return 'Languages';
			},
			//#endregion
		}
	);
}

interface JQuery
{
	translationPane:
	{
		(...args: any[]):												any;
	}
}

interface JQueryElizaNamespace
{
	translationPane: (options?: Widget.TranslationPane.Options, element?: JQuery) => Widget.TranslationPane.Widget;
}

