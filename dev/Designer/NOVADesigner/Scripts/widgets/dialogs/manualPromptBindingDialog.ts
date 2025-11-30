namespace Dialogs
{
	export function manualPromptBindingDialog(prompts: JQuery, defaultVoiceTalent: string, application: Applications.SpeechApplication): JQueryPromise<void>
	{
		return $.Deferred<void>(function(defer)
		{
			let currentMarked:	Prompts.MarkedPromptBindable;
			let index:			number;
			let key:			string;
			let timer:			number;
			let dialog:			JQuery									= $('<div>');
			let markedPrompts:	Array<Prompts.MarkedPromptBindable>		= _.map(prompts, (p) => $(p).markedPromptBindable('getValue'));
			let vtSelect:		StringDictionary<string>				= { '': `Module Default (${defaultVoiceTalent})`,  };
			//#region build list of voice talents
			_.each
			(	application.VoiceTalents.sort( function(a, b) { return a.localeCompare(b); } ),
				function(voiceTalent)
				{
					let vt = VoiceTalents.get(voiceTalent);

					if(vt)
						vtSelect[vt.Name] = `${vt.Name}  (${vt.Gender}) - ${Languages.get(vt.Language).Name}`;
				}
			);
			//#endregion
			//#region displayAudioPrompt
			function displayAudioPrompt(audioPrompt: AudioPrompts.AudioPrompt, bound: boolean, diffedText: string): JQuery
			{
				let voiceTalent = VoiceTalents.get(currentMarked.VoiceTalent || defaultVoiceTalent);

		return	$('<tbody>')
				.append
				(	$('<tr>')
					.append
					(	//#region Rank
						$('<td class="rank" rowspan="4">')
						.text(Math.floor(audioPrompt.Ranking * 100)),
						//#endregion
						//#region Bind / Unbind
						$('<td class="button" rowspan="4">')
						.append
						(	$('<button>')
							.button( { text: false, icons: { primary: bound ? 'ui-icon-radio-off' : 'ui-icon-radio-on' } } )
							.on
							(	'click',
								function()
								{
									if(bound)
										currentMarked.Bindings[key].BoundAudioPrompt	= null;
									else
										currentMarked.Bindings[key].BoundAudioPrompt	= audioPrompt.Name;

									_.each
									(	currentMarked.Bindings,
										function(binding, k)
										{
											dialog.find(`.markedPromptText li[key="${k}"] img`)
											.attr('src', `/Images/State/${binding.BoundAudioPrompt ? 'green' : 'red'}.png`);
										}
									);

									let bs	= currentMarked.bindingState();
									dialog.find(`.markedPrompts li[index="${index}"] img`)
									.attr('src', `/Images/State/${bs === 'bound' ? 'green' : (bs === 'partially' ? 'yellow' : 'red')}.png`);
									search();
								}
							)
						),
						//#endregion
						//#region Play
						$('<td class="button" rowspan="4">')
						.append
						(	$('<button>')
							.button( { text: false, icons: { primary: 'ui-icon-volume-on' } } )
							.on
							(	'click',
								function()
								{
									AudioPrompts.playS3(audioPrompt.Name);
								}
							)
						),
						//#endregion
						//#region "Prompt Text"
						$('<td class="label">')
						.text('Prompt Text:'),
						//#endregion
						//#region Prompt Text
						$('<td class="value" colspan="3">')
						.html(diffedText)
						//#endregion
					),
					$('<tr>')
					.append
					(	//#region "Voice Talent"
						$('<td class="label">')
						.text('Voice Talent:'),
						//#endregion
						//#region Voice Talent
						$('<td class="value">')
						.addClass(audioPrompt.VoiceTalent != voiceTalent.Name ? 'not-matched' : null)
						.text(audioPrompt.VoiceTalent + ' (' + audioPrompt.Gender + ') - ' + audioPrompt.Language),
						//#endregion
						//#region "Deprecated"
						$('<td class="label">')
						.text('Deprecated:'),
						//#endregion
						//#region depreacted
						$('<td class="value">')
						.css('color', audioPrompt.Deprecated ? 'red' : 'black')
						.text(audioPrompt.Deprecated ? 'Yes' : 'No')
						//#endregion
					),
					$('<tr>')
					.append
					(	//#region "Tags"
						$('<td class="label">')
						.text('Tags:'),
						//#endregion
						//#region tags
						$('<td class="value">')
						.text(audioPrompt.Tags),
						//#endregion
						//#region "Notes"
						$('<td class="label">')
						.text('Notes:'),
						//#endregion
						//#region notes
						$('<td class="value">')
						.text(audioPrompt.Notes)
						//#endregion
					),
					$('<tr>')
					.append
					(	//#region "Duration"
						$('<td class="label">')
						.text('Duration:'),
						//#endregion
						//#region duration
						$('<td class="value">')
						.text(audioPrompt.Duration),
						//#endregion
						//#region "Recorded"
						$('<td class="label">')
						.text('Recorded:'),
						//#endregion
						//#region recorded
						$('<td class="value">')
						.text(audioPrompt.DateRecorded)
						//#endregion
					)
				)
			}
			//#endregion
			//#region search
			function search(): void
			{
				let binding		= currentMarked.Bindings[key];
				let voiceTalent	= VoiceTalents.get(currentMarked.VoiceTalent || defaultVoiceTalent);

				AudioPrompts.Service.search
				(	binding.BoundAudioPrompt,
					binding.PromptText,
					voiceTalent.Name,
					Languages.get(voiceTalent.Language).Name,
					voiceTalent.Gender,
					currentMarked.Tags ? currentMarked.Tags.join(' ') : null
				)
				.done
				(	function(result)
					{
						let table	= dialog.find('.currentBinding table');

						table.find('tbody').remove();
						if(result.BoundAudioPrompt)
						{
							table.find('thead').show();
							table.append(displayAudioPrompt(result.BoundAudioPrompt, true, result.BoundAudioPrompt.PromptText));
						}
						else
						{
							table.find('thead').hide();

							table
							.append
							(	$('<tbody>')
								.append
								(	$('<tr>')
									.append( $('<td colspan="7">').text('Not bound to an Audio Prompt.').css('text-align', 'center') )
								)
							);
						}

						table	= dialog.find('.searchResults table');
						table.find('tbody').remove();

						if(_.size(result.AudioPrompts) > 0)
						{
							table.find('thead').show();

							let originalPromptText = currentMarked.Bindings[key].PromptText;
							_.each
							(	result.AudioPrompts,
								function(audioPrompt, i)
								{
									var dmp	= new diff_match_patch();
									var d	= dmp.diff_main(originalPromptText, audioPrompt.PromptText);
									dmp.diff_cleanupSemantic(d);
									table.append(displayAudioPrompt(audioPrompt, false, dmp.diff_prettyHtml(d)));
								}
							);
						}
						else
						{
							table.find('thead').hide();

							table
							.append
							(	$('<tbody>')
								.append
								(	$('<tr>')
									.append( $('<td colspan="7">').text('No audio prompts found matching search criteria.').css('text-align', 'center') )
								)
							);
						}
					}
				)
				;
			};
			//#endregion

			dialog
			//#region Marked Prompts
			.append
			(	$('<fieldset class="markedPrompts">')
				.append
				(	$('<legend>').text('Marked Prompts'),
					$('<div class="scroll">')
					.append
					(	$('<ul>')
						.append
						(	_.map
							(	markedPrompts,
								function(prompt, i)
								{
									let bs		= prompt.bindingState();
									let color	= bs === 'bound' ? 'green' : (bs === 'partially' ? 'yellow' : 'red');

							return	$('<li class="markedPrompt">')
									.attr('index', i)
									.append
									(	$('<img>').attr('src', `/Images/State/${color}.png`),
										_.map
										(	prompt.Fragments,
											function(fragment)
											{
												if(fragment instanceof Fragments.TextFragment)
													return $('<span>').attr('type', 'textFragment').text(fragment.Text);
												else
												if(fragment instanceof Fragments.DefinitionFragment)
												{
													let definition	= application.Definitions[fragment.Definition.toLowerCase()];
													let type		= definition ? definition.$type.toSmallCase() : null;

													return $('<span class="definition-color">').attr('type', 'definitionFragment').attr('definitionType', type).text(fragment.Definition);
												}
											}
										)
									)
									.on
									(	'click',
										function(event)
										{
											$(this).closest('ul').children('.ui-state-highlight').removeClass('ui-state-highlight');
											$(event.target).closest('li').addClass('ui-state-highlight');

											index			= i;
											currentMarked	= prompt;

											dialog.find('.markedPromptProperties [name=voiceTalent]').val(currentMarked.VoiceTalent);
											dialog.find('.markedPromptProperties [name=tags]').val(currentMarked.Tags ? currentMarked.Tags.join(' ') : '');

											dialog.find('.markedPromptText ul').empty()
											.append
											(	_.map
												(	currentMarked.Bindings,
													function(binding, key)
													{
												return	$('<li>').attr('key', key).attr('boundAudioPrompt', binding.BoundAudioPrompt)
														.append
														(	$('<img>').attr('src', `/Images/State/${binding.BoundAudioPrompt ? 'green' : 'red'}.png`),
															$('<span>').text(binding.PromptText)
														);
													}
												)
											)
											.find('li').first().trigger('click');
										}
									)
								}
							)
						)
					)
				)
			)
			//#endregion
			//#region markedPromptProperties
			.append
			(	$('<fieldset class="markedPromptProperties">')
				.append( $('<legend>').text('Properties') )
				.append
				(	UI.Form.create
					(
						{
							errorIndicator:	'row',
							labelWidth:		100,
							columnWidth:	300,
							rows:
							[
								{
									label:			'Voice Talent',
									columns:
									[
										UI.Field.select
										(	String.empty,
											{
												name:			'voiceTalent',
												values:			vtSelect,
												change:			function()
												{
													if($(this).val())
														currentMarked.VoiceTalent	= $(this).val();
													else
														currentMarked.VoiceTalent	= null;

													search();
												}
											}
										)
									]
								},
								{
									label:			'Tags',
									columns:
									[
										UI.Field.text
										(	String.empty,
											{	name:			'tags',
												change:			function()
												{
													currentMarked.Tags	= $(this).val().compressWhitespace().trim().split(' ');

													if(timer)
														Delay.cancel(timer);
													timer = Delay( function() { timer = null; search(); }, 1500 );
												}
											}
										)
									]
								}
							]
						}
					)
				)
			)
			//#endregion
			//#region markedPromptText
			.append
			(	$('<fieldset class="markedPromptText">')
				.append
				(	$('<legend>').text('Prompt Text'),
					$('<div class="scroll">')
					.append
					(	$('<ul>')
						.on
						(	'click',
							function(event)
							{
								let li	= $(event.target).closest('li');

								li.parent().children('.ui-state-highlight').removeClass('ui-state-highlight');
								li.addClass('ui-state-highlight');

								key	= $(event.target).closest('li').attr('key');
								search();
							}
						)
					)
				)
			)
			//#endregion
			//#region Current Binding
			.append
			(	$('<fieldset class="currentBinding">')
				.append
				(	$('<legend>').text('Current Binding'),
					$('<table>')
					.append
					(	$('<colgroup>')
						.append
						(	$('<col>').css('width',  '50px'),
							$('<col>').css('width',  '50px'),
							$('<col>').css('width',  '50px'),
							$('<col>').css('width', '100px'),
							$('<col>').css('width', '200px'),
							$('<col>').css('width', '100px'),
							$('<col>').css('width', '200px')
						),
						$('<thead>')
						.append
						(	$('<tr>')
							.append
							(	$('<th>').text('Rank'),
								$('<th>').text('Unbind'),
								$('<th>').text('Play'),
								$('<th colspan="4">').text('Audio Prompt')
							)
						)
					)
				)
			)
			//#endregion
			//#region Search Results
			.append
			(	$('<fieldset class="searchResults">')
				.append
				(	$('<legend>').text('Search Results'),
					$('<div class="scroll">')
					.append
					(	$('<table>')
						.append
						(	$('<colgroup>')
							.append
							(	$('<col>').css('width',  '50px'),
								$('<col>').css('width',  '50px'),
								$('<col>').css('width',  '50px'),
								$('<col>').css('width', '100px'),
								$('<col>').css('width', '200px'),
								$('<col>').css('width', '100px'),
								$('<col>').css('width', '200px')
							),
							$('<thead>')
							.append
							(	$('<tr>')
								.append
								(	$('<th>').text('Rank'),
									$('<th>').text('Bind'),
									$('<th>').text('Play'),
									$('<th colspan="4">').text('Audio Prompt')
								)
							)
						)
					)
				)
			)
			//#endregion
			.dialog
			(
				{
					modal:			true,
					width:			810,
					dialogClass:	'manualPromptBindingDialog no-close',
					title:			'Marked Prompts',
					closeOnEscape:	false,
					buttons:
					[
						{
							icons:			{ primary: 'ui-icon-check' },
							showText:		false,
							click:			function()
							{
								_.each
								(	markedPrompts,
									function(prompt, i)
									{
										$(prompts[i]).closest('.promptList').promptList('do', () => $(prompts[i]).replaceWith( prompt.widget($(prompts[i]).prompt('option'))));
									}
								);

								$(this).dialog('destroy').remove();
								defer.resolve();
							}
						}
					]
				}
			)
			.find('.markedPrompts ul li').first().trigger('click');
		}).promise();
	}
}
