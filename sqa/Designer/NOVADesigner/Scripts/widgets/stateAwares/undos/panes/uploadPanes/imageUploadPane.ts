namespace Widget.ImageUploadPane
{
	//#region groups
	const	groups			=
	[
		new Color.RGB( 204,   0,   0),	//red
		new Color.RGB( 251, 148,  11),	//orange
		new Color.RGB( 255, 255,   0),	//yellow
		new Color.RGB(   0, 204,   0),	//green
		new Color.RGB(  60, 192, 198),	//teal
		new Color.RGB(   0,   0, 255),	//blue
		new Color.RGB( 118,  44, 167),	//purple
		new Color.RGB( 255, 155, 191),	//pink
		new Color.RGB( 255, 255, 255),	//white
		new Color.RGB( 153, 153, 153),	//grey
		new Color.RGB(   0,   0,   0),	//black
		new Color.RGB( 124,  84,  24),	//brown
	];
	const	defaultGroup	= 8;
	//#endregion
	//#region findDominateColor
	export function findDominateColor(image: HTMLImageElement)
	{
		let canvas	= document.createElement('canvas');
		let context	= canvas.getContext('2d');
		let width	= canvas.width	= image.width;
		let height	= canvas.height	= image.height;

		$(document.body).append(canvas);

		context.drawImage(image, 0, 0, width, height);
		let imageData	= context.getImageData(0, 0, width, height);
		let pixels		= imageData.data;
		let pcount		= width * height;
		let samples		= [] as Array<[number, number, number]>;
		let grain		= 100;//Math.ceil(pcount / 100000);

		for(let i = 0; i < pcount; i += grain)
		{
			let	offset	= i * 4;

			let r	= pixels[offset + 0];
			let g	= pixels[offset + 1];
			let b	= pixels[offset + 2];
			let a	= pixels[offset + 3];

			if(a > 125 && !(r >= 250 && g >= 250 && b >= 250))
				samples.push([r, g, b]);
		}

		let index	= null;
		let q		= MMCQ.quantize(samples, 5);
		if(q)
		{
			let rgb	= new Color.RGB(q.palette()[0]);

			//$(image).closest('.details').find('fieldset').css('background-color', `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`);

			let dist	= Infinity;

			for(let i = 0; i < groups.length; ++i)
			{
				let d	= groups[i].compareTo(rgb);

				if(d < dist)
				{
					index	= i;
					dist	= d;
				}
			}
		}
		else
			index	= defaultGroup;

		context.clearRect(0, 0, width, height);
		$(canvas).empty().remove();

		return index;
	}
	//#endregion

	export interface Options	extends Widget.UploadPane.Options
	{
	}

	export interface Widget		extends Widget.UploadPane.Widget
	{
		options:									Options;

		_checkDuplicates():							void;
	}

	$.widget
	(	'eliza.imageUploadPane',
		$.eliza.uploadPane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Image Upload',
				accept:				'image/*',
				pattern:			/\.(gif|jpg|jpeg|tiff|png)$/i,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.addClass('imageUploadPane');
			},
			//#endregion
			//#region override(uploadPane) _createDetails
			_createDetails:								function(file)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				function afterLoad(dataURL: string, img : JQuery, defer: JQueryDeferred<JQuery>)
				{
					let image	= img[0] as HTMLImageElement;
					let width	= image.width;
					let height	= image.height;
					let w		= width;
					let h		= height;

					if(w > 200 || h > 200)
					{
						if(w > h)
						{
							h	= h/w * 200;
							w	= 200;
						}
						else
						{
							w	= w/h * 200;
							h	= 200;
						}
					}
					img.css( { width: w, height: h } );

					defer.resolve
					(	$('<div class="details">')
						.append
						(	$('<div class="image">')
							.append( img ),
							$('<div class="form">')
							.append
							(	UI.Form.create
								(
									{
										labelWidth:		100,
										columnWidth:	300,
										rows:
										[
											{
												errorMessageName:	'inCloud'
											},
											{
												errorMessageName:	'isDuplicate'
											},
											{
												columns:
												[
													UI.Field.hidden
													(
														[
															{
																name:		'width',
																value:		width,
															},
															{
																name:		'height',
																value:		height,
															},
															{
																name:		'sha1',
																value:		sha1(dataURL),
															}
														]
													)
												]
											},
											{
												label:		'Customer',
												columns:
												[
													$('<div name="customerID">')
													.dropdown
													(
														{
															title:			'Customer',
															placeholder:	'Customer Name',
															choices:		Customers.select,
															sortBy:			'text',
															required:		true,
														}
													).val(null)
													.on('update', () => widget._checkDuplicates())
												]
											},
											{
												label:		'Color',
												columns:
												[
													$('<fieldset name="color">').colorGroup().val(findDominateColor(image))
												]
											},
											{
												label:		'Description',
												columns:
												[
													$('<p name="description">').paragraph
													(
														{
															required:		true,
															placeholder:	'Image Description',
															title:			'Description',
															trim:			true,
														}
													).val(String.empty)
												]
											},
											{
												label:		'Tags',
												columns:
												[
													$('<p name="tags">').paragraph( { placeholder: 'Image Tags', title: 'Tags', trim: true, compressWhitespace: true, lowerCase: true } ).val(String.empty)
												]
											}
										]
									}
								)
							)
						)
					);					
				}

				return $.Deferred<JQuery>(function(defer)
				{
					let reader	= new FileReader();

					reader.onload	= function(event: Event)
					{
						let dataURL	= (event.target as FileReader).result;
						let img = $('<img>');
						img[0].onload = function(evt)
						{
							afterLoad(dataURL, img, defer);
						};
						img[0].onerror = function(evt)
						{
							Dialogs.message('Error', `The file [${file.name}] does not contain an image.`);
							defer.reject();
						};

						img.attr('src', dataURL);	// starts the load

					}

					reader.readAsDataURL(file);
				}).promise();
			},
			//#endregion
			//#region override(uploadPane) _readyToProcess
			_readyToProcess:			function()
			{
				let widget	= <Widget>this;

				widget._checkDuplicates();
			},
			//#endregion
			//#region override(uploadPane) _upload
			_upload:						function(tile)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let image		= tile.find('img');
				let dataURI		= image.attr('src');
				let filename	= tile.find('.filename').text();
				let customerID	= +(tile.find('[name=customerID]').val());
				let color		= +(tile.find('.color:checked').val());
				let description	= (tile.find('[name=description]').val() as string);
				let tags		= (tile.find('[name=tags]').val() as string).trim().compressWhitespace().split(' ');
				let width		= +tile.find('[name=width]').val();
				let height		= +tile.find('[name=height]').val();

				if(tags.length === 0)			tags		= null;

				widget._queueUpload(() => Images.Service.upload(dataURI, filename, customerID, color, description, tags, width, height));
			},
			//#endregion
			//#region _checkDuplicates
			_checkDuplicates:				function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let checks		= [] as Images.Service.ImageDuplicateCheck[];

				widget._busy(true);

				element.find('.tile').each
				(	function()
					{
						let tile		= $(this);
						let customerID	= tile.find('[name=customerID]').val() as number;

						if(!_.isNil(customerID))
						{
							checks.push
							(
								{
									ID:				tile.prop('id'),
									Sha1:			tile.find('[name=sha1]').val(),
									Filename:		tile.find('.filename').text(),
									CustomerID:		customerID,
								}
							);
						}
					}
				);

				if(checks.length)
				{
					console.log(checks);

					Images.Service.checkDuplicates(checks)
					.done
					(	function(results)
						{
							console.log(results);
							_.each
							(	results,
								function(dcr, id)
								{
									if(dcr.CloudDuplicate)
									{
										let msg	= 'This image has already been uploaded to the cloud.';

										Errors.set($(`#${id}`).find('[name=inCloud]').text(msg), msg);
									}
									else
										Errors.clear($(`#${id}`).find('[name=inCloud]').text(String.empty));

									if(dcr.LocalDuplicates.length)
									{
										let msg	= `This prompt duplicates ${dcr.LocalDuplicates.length > 1 ? 'others' : 'another'} in this batch: ${_.map(dcr.LocalDuplicates, (id) => results[id].Filename).coordinate()}.`;

									Errors.set($(`#${id}`).find('[name=isDuplicate]').text(msg), msg);
									}
									else
										Errors.clear($(`#${id}`).find('[name=isDuplicate]').text(String.empty));
								}
							);

							widget._busy(false);
						}
					);
				}
				else
					widget._busy(false);
			},
			//#endregion
			//#region friendlyName
			friendlyName:			function()
			{
				return 'Image Upload';
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	imageUploadPane(options?: Widget.ImageUploadPane.Options, element?: JQuery): Widget.ImageUploadPane.Widget;
}

interface JQuery
{
	imageUploadPane(...args: any[]):		any;
}


