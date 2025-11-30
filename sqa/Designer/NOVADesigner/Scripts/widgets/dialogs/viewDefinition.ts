namespace Dialogs
{
	//#region view
	export function viewDefinition(definition: Definitions.Definition, application: Applications.Application): void
	{
		let table	= $('<table>')
		//#region Name & Type
		.append
		(	$('<tr>')
			.append
			(	$('<td>').text('Name'),
				$('<td>').text(definition.Name)
			),
			$('<tr>')
			.append
			(	$('<td>').text('Type'),
				$('<td>').text(Definitions.getDefinitionTypes(null)[definition.$type])
			)
		);
		//#endregion
		//#region RetrievableDefinition
		if(definition instanceof Definitions.RetrievableDefinition)
		{
			table
			.append
			(	$('<tr>')
				.append
				(	$('<td>').text('Retrieve From'),
					$('<td>').text( Definitions.retrieveFromLegend[definition.RetrieveFrom] )
				),
				definition.RetrieveFrom === 'Internal'
				?	$('<tr>')
					.append
					(	$('<td>').text('Initial value'),
						$('<td>').text( definition.InternalValue )
					)
				:	null
			);
		}
		//#endfregion
		//#region alternation
		if(definition instanceof Definitions.Alternation)
		{
			table.append
			(	$('<tr>')
				.append
				(	$('<td>').text('Variable Name'),
					$('<td>').text( definition.VariableName )
				),
				$('<tr>')
				.append
				(	$('<td>').text('Mappings'),
					$('<td>')
					.append
					(	$('<div class="scroll">')
						.append
						(	$('<table class="stripe">')
							.append( _.map(definition.Mappings, (value, key) => $('<tr>').append( $('<td>').text(key), $('<td>').text(value) )) )
						)
					)
				)
			);
		}
		else
		//#endregion
		//#region constant
		if(definition instanceof Definitions.Constant)
		{
			table
			.append
			(	$('<tr>')
				.append
				(	$('<td>').text('Value'),
					$('<td>').text(definition.Value)
				)
			);
		}
		else
		//#endregion
		//#region parameter
		if(definition instanceof Definitions.Parameter)
		{
			table
			.append
			(	$('<tr>')
				.append
				(	$('<td>').text('Data Type'),
					$('<td>').text( definition.DataType )
				)
			);

			
			if(application instanceof Applications.SmsApplication)
			{
				table
				.append
				(	$('<tr>')
					.append
					(	$('<td>').text('Maximum Length (characters)'),
						$('<td>').text(definition.Size)
					)
				);
			}
		}
		//#endregion
		//#region schedule
		else
		if(definition instanceof Definitions.Schedule)
		{
			table.append
			(	$('<tr>')
				.append
				(	definition.GMTSourceDefinition
					? $('<td>').text('GMT from Definition')
					: $('<td>').text('GMT Time Shift'),
					definition.GMTSourceDefinition
					? $('<td>').append(definition.GMTSourceDefinition)
					: Definitions.gmtTimeShift[definition.GMTTimeShift]
				),
				$('<tr>')
				.append
				(	$('<td>').text('Schedule'),
					$('<td>')
					.append
					(	$('<div class="scroll">')
						.append
						(	$('<table class="stripe schedule">')
							.append
							(	$('<tr>')
								.append
								(	$('<th>').text('Mo'),
									$('<th>').text('Tu'),
									$('<th>').text('We'),
									$('<th>').text('Th'),
									$('<th>').text('Fr'),
									$('<th>').text('Sa'),
									$('<th>').text('Su'),
									$('<th>').text('Start'),
									$('<th>').text('End')
								),
								_.map
								(	definition.Ranges,
									function(range)
									{
								return	$('<tr>')
										.append
										(	$('<td>').append( $('<span class="ui-icon">').addClass(range.DaysOfTheWeek['Monday']	? 'eliza-icon-checkbox-on' : 'eliza-icon-checkbox-off') ),
											$('<td>').append( $('<span class="ui-icon">').addClass(range.DaysOfTheWeek['Tuesday']	? 'eliza-icon-checkbox-on' : 'eliza-icon-checkbox-off') ),
											$('<td>').append( $('<span class="ui-icon">').addClass(range.DaysOfTheWeek['Wednesday']	? 'eliza-icon-checkbox-on' : 'eliza-icon-checkbox-off') ),
											$('<td>').append( $('<span class="ui-icon">').addClass(range.DaysOfTheWeek['Thursday']	? 'eliza-icon-checkbox-on' : 'eliza-icon-checkbox-off') ),
											$('<td>').append( $('<span class="ui-icon">').addClass(range.DaysOfTheWeek['Friday']	? 'eliza-icon-checkbox-on' : 'eliza-icon-checkbox-off') ),
											$('<td>').append( $('<span class="ui-icon">').addClass(range.DaysOfTheWeek['Saturday']	? 'eliza-icon-checkbox-on' : 'eliza-icon-checkbox-off') ),
											$('<td>').append( $('<span class="ui-icon">').addClass(range.DaysOfTheWeek['Sunday']	? 'eliza-icon-checkbox-on' : 'eliza-icon-checkbox-off') ),
											$('<td>').text(range.StartTime.slice(0, 5)),
											$('<td>').text(range.EndTime.slice(0, 5))
										)
										;
									}
								)
							)
						)
					)
				)
			)
			;
		}
		//#endregion
		//#region synthesized
		else
		if(definition instanceof Definitions.Synthesized)
		{
			table
			.append
			(	$('<tr>')
				.append
				(	$('<td>').text('Synthesis Type'),
					$('<td>').text( Definitions.synthesisType[definition.SynthesisType] )
				),
				definition.SynthesisType === 'Tone' || definition.SynthesisType === 'Silence'
				?	$('<tr>')
					.append
					(	$('<td>').text('Duration'),
						$('<td>').text((definition.Duration/1000).metric() + 's' )
					)
				:	null,
				definition.SynthesisType === 'Tone'
				?	$('<tr>')
					.append
					(	$('<td>').text('Frequency'),
						$('<td>').text(definition.Frequency + 'hZ')
					)
				:	null,
				definition.SynthesisType === 'DTMF'
				?	$('<tr>')
					.append
					(	$('<td>').text('Tones'),
						$('<td>').text(definition.Tones)
					)
				:	null
			)
			;
		}
		//#endregion
		//#region variable
		else
		if(definition instanceof Definitions.Variable)
		{
			table
			.append
			(	$('<tr>')
				.append
				(	$('<td>').text('Value Options'),
					$('<td>').append
					(	$('<div class="scroll">')
						.append
						(	$('<table class="stripe">')
							.append
							(	_.map
								(	definition.ValueOptions,
									function(option)
									{
								return	$('<tr>')
										.append( $('<td>').text(option) )
									}
								)
							)
						)
					)
				)
			)
			;
		}
		//#endregion
		//#region DefinitionList
		else
		if(definition instanceof Definitions.DefinitionList)
		{
			table
			.append
			(	$('<tr>')
				.append
				(	$('<td>').text('List Presentation'),
					$('<td>').text(Definitions.coordinatorLegend[definition.Coordinator])
				)
			)
			.append
			(	$('<tr>')
				.append
				(	$('<td>').text('Definitions'),
					$('<td>').append
					(	$('<div class="scroll">')
						.append
						(	$('<table class="stripe">')
							.append
							(	_.map
								(	definition.Definitions,
									function(name)
									{
								return	$('<tr>')
										.append( $('<td>').text(name) )
									}
								)
							)
						)
					)
				)
			);

		}
		if(Definitions.supportsFormattingAndPresentation(definition, application))
		{
			let sof = Definitions.toStringOutputFormatting(definition);
			table
			.append
			(
				$('<tr>').addClass('formatSeparator').append($('<td colSpan="99">').append($('<hr>'))),
				$('<tr>')
				.append
				(	$('<td>').text('Formatting'),
					$('<td>').text( Definitions.formattingLegend[sof.Formatting] )
				),
				$('<tr>')
				.append
				(	$('<td>').text('Presentation'),
					$('<td>').text( Definitions.presentationLegend[sof.Presentation] )
				)
			);
		}

		if('SpokenAs' in definition)
		{
			var spoken	= definition as any as Definitions.ISpeakable;

			if(application instanceof Applications.SpeechApplication)
			{
				table
				.append
				(	$('<tr>')
					.append
					(	$('<td>').text('Spoken As'),
						$('<td>').text( Definitions.spokenAsChoices[spoken.SpokenAs] )
					)
				);
				if(spoken.SpokenAs === 'Custom')
				{
					table
					.append
					(
						$('<tr>')
						.append
						(	$('<td>').text('Path to file'),
							$('<td>').text( spoken.SpokenAsCustomPath )
						)
					);
				}
				table
				.append
				(	$('<tr>')
					.append
					(	$('<td>').text('Suppress Validity Check'),
						$('<td>').text( spoken.SuppressCheck ? 'Yes' : 'No' )
					)
				);
			}
		}

		//#endregion
		let	validation	= definition.validate(application, true);
		if(validation)
		{
			table.append
			(	$('<tr>')
				.append( $('<td class="ui-state-error" colspan="2">').text(validation) )
			);
		}

		let wrapper = $('<div>').addClass('ui-widget-content')
			.append(table);

		Dialogs.message
		(	`Definition: ${definition.Name}`,
			wrapper,
			{
				className:	'viewDefinitions',
				width:		500
			}
		);
	}
	//#endregion
}