namespace Widget.SelectConditionBlock
{
	import Automatic = Widget.Undoable.Automatic;

	//#region Options
	export interface Options extends Widget.ModuleComponent.Options
	{
		/**
		 * Test and filtering use this to evaluate themselves.
		 */
		testCondition?: Conditions.ConditionExpression;
	}
	//#endregion
	//#region Widget
	export interface Widget extends Widget.ModuleComponent.Widget
	{
		options:												Options;

		/**
		 * The Select component calls this to update the label.
		 * @param label 
		 * @param sequenceNumber 
		 * @returns {} 
		 */
		setLabel(label: string, sequenceNumber: number): void;

		setValue(value: ModuleComponents.SelectConditionBlock):		JQueryPromise<void>;
		getValue():												ModuleComponents.SelectConditionBlock;
	}
	//#endregion

	$.widget
	(	'eliza.selectConditionBlock',
		$.eliza.moduleComponent,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				testCondition: null
			},
			//#endregion
			//#region _create
			_create:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.addClass('selectConditionBlock')
				.attr('type', 'selectConditionBlock')
				.append
				(	$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append
						(	$('<div name="label">')
						)
						.append
						(	$('<div name="conditionContents">')
							.append($('<div class="gutter left">'))
							.append
							(	$('<div class="lane">')
							//	.append( $('<div>').assemblyComponentInserter(widget._passthroughOptions()) )
							)
							.append($('<div class="gutter right">'))
						)
					)
				);
			},
			//#endregion

			//#region override(moduleComponent) _lane
			_lane:					function()
			{
				let widget	= <Widget>this;

				return widget._content().children('[name=conditionContents]').children('.lane');;
			},
			//#endregion
			setLabel: function(label: string, sequenceNumber: number): void
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				if (Object.isNullUndefinedOrWhitespace(label))
					label = 'Label';
				label = `<span class="labelPart">${label}</span> <span class="numberPart">${sequenceNumber}</span>`;
				element.find('[name=label]').html(label);
			},
			//#region override(moduleComponent) filter
			filter:						function(filtered)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.children('.filter').attr('title', element.find('[name=label]').text());

				widget._super(filtered);
			},
			//#endregion
			//#region override(moduleComponent) test
			test:						function(profile, override?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

				let condPlaceholder = $('<div>').condition(widget._passthroughOptions());
				condPlaceholder.condition('setValue', options.testCondition);
				let ok		= condPlaceholder.condition('filter', profile);

				widget._lane().children('.moduleComponent').each
				(	function()
					{
						$(this).moduleComponent('test', profile);
					}
				);

				widget.filter(override ? false : ok);
				return ok;
			},
			//#endregion

			//#region inserted
			inserted:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				element.parent().trigger('childAdded');
				
			},
			//#endregion
			//#region remove
			remove:								function()
			{	
				let widget	= <Widget>this;
				let element	= widget.element;
				widget._super();
				element.parent().trigger('childRemoved');

			},
			//#endregion
			//#region override(moduleComponent) setValue
			/**
			 * The Label is not a value, so its not set here. Use setLabel instead.
			 * The Condition is auto generated. It is not set here.
			 * @param selectConditionBlock 
			 * @returns {} 
			 */
			setValue:						function(selectConditionBlock)
			{
				let widget	= <Widget>this;
				let element = widget.element;
				let options	= widget.options;

				return $.Deferred<void>(function(defer)
				{
					if(selectConditionBlock instanceof ModuleComponents.SelectConditionBlock)
					{
						widget._super(selectConditionBlock)
						.done
						(	function()
							{

								let lane	= widget._lane();

								lane.empty();

								_.each
								(	selectConditionBlock.ConditionContents,
									function(component)
									{
										let w	= component.widget(widget._passthroughOptions());

										lane.append
										(	$('<div>').assemblyComponentInserter( $.extend({ id: 'B' + component.ID}, widget._passthroughOptions()) ),
											w
										);

										w.moduleComponent('inserted');
									}
								);

								lane.append($('<div>').assemblyComponentInserter( $.extend({ id: 'A' + selectConditionBlock.ID}, widget._passthroughOptions()) ));

								widget._checkIsEditable(false, true);
								widget.validate();
								defer.resolve();
							}
						)
						.fail(defer.reject)
						;									
					}
					else
						throw new TypeError('setValue must be called with type ModuleComponents.SelectConditionBlock');
				}).promise();
			},
			//#endregion
			//#region override(moduleComponent) getValue
			getValue:						function()
			{
				let widget					= <Widget>this;
				let element					= widget.element;
				let content					= widget._content();
				let data			= new ModuleComponents.SelectConditionBlock(widget._super());

				widget._lane().children('.moduleComponent').each
				(	function(index, elem)
					{
						let childComponent = $(elem).moduleComponent('getValue') as ModuleComponents.ModuleComponent;
						data.ConditionContents.push( childComponent);
					}
				);

				return data;
			},
			//#endregion
			////#region _setStateValue
			//_setStateValue:								function(value, operation, undo)
			//{
			//	let widget	= <Widget>this;
			//	let element	= widget.element;

			//	widget._super(value, operation, undo);
			//	element.parent().trigger('refreshChildren');
			//},
			////#endregion

		}
	);
}

interface JQueryElizaNamespace
{
	selectConditionBlock(options?: Widget.SelectConditionBlock.Options, element?: JQuery): Widget.SelectConditionBlock.Widget;
}

interface JQuery
{
	selectConditionBlock:
	{
		(...args: any[]): any;
	}
}


