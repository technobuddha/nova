namespace ImageLibraryUtilities
{
	/**
		Utilities to work with ImageLibrary.
	*/


	export class ImageUrlManager
	{
		constructor(applicationId: number)
		{
			this._applicationId = applicationId;
		}
		private _imageLoadError = false;	// when true, the URL to the image failed to return an image
		private _applicationId : number;

		/**
		 * Changes the URL using the Image Library.
		 * @param url - Current URL
		 * @returns JQuery Promise. When Done, it has new URL. When Failed, no change.
		 */
		public ChangeImage(url: string) : JQueryPromise<string>
		{
			let self = this;
			return $.Deferred<string>(function(defer)
			{
				let body = $('<div id="selectFromLibrary">').imagePicker({
					applicationID: self._applicationId
					}).on('selected', function(evt, data)
					{
						$('#OK_ImagePickerDialog').button(!_.isNil(data) ? 'enable': 'disable');
					});
				body.imagePicker('setValue', url);
				Dialogs.action
				(
					{
						title:		'Select an image',
						message:	body,
						width:		1000,
						maxHeight:  1000,
						buttons:
						[
							{
								action:		'ok',
								id:			'OK_ImagePickerDialog',
								text:		'OK',
								icons:		{ primary: 'ui-icon-check' },
								disabled:	true
							}
						]
					}
				)
				.done
				(	function(action, d)
					{
						defer.resolve(<string>body.imagePicker('getValue'));
					}
				)
				.fail(defer.reject);
			}).promise();

		}
		/**
			* When opening this dialog, if the url exists but is not valid,
			* try to find a match. It opens a dialog while that happens.
			* The dialog will either reveal a list of matching customers
			* or will just close automatically because there was no match.
			 * @param url - Current URL
			 * @returns JQuery Promise. When Done, it has new URL. When Failed, no change.
			*/
		public ResolveExternalUrl(url: string) : JQueryPromise<string>
		{
			let dialog = null;	// will get the dialog reference created by Dialogs.action.
			let container = this;
			function ImagesToContent(images)
			{
				let imagesGroup = $('<div>');
				imagesGroup.append($('<div>').text('Matching images were found for these customers. Select a customer:'));
				for (let i = 0; i < images.length; i++)
				{
					imagesGroup.append(
						$('<div>').addClass('row').append(
							$(`<input type="radio" id="resolveExternalUrlCustomerId${i}" name="resolveExternalUrlCustomerId" value="${i}" />`),
							$(`<label for="resolveExternalUrlCustomerId${i}">`).text(Customers.get(images[i].CustomerID)),
							$('<br>'))
						);
				}
				imagesGroup.append(
					$('<div>').addClass('row').append(
						$('<input type="radio" id="resolveExternalUrlCustomerIdNone" name="resolveExternalUrlCustomerId" value="" />'),
						$('<label for="resolveExternalUrlCustomerIdNone">').text('None of the above'),
						$('<br>'))
					);
				imagesGroup.find('input[type=radio]').each
				(	function()
					{
						$(dialog).on('click', function() { $('#resolveExternalUrlOK').button('option', 'disabled', false); } );
					}
				);

				return imagesGroup;
			}

			function ForceOK()
			{
				$(dialog).closest('.ui-dialog').find('button[action=ok]').trigger('click');
			}
			function ForceCancel()
			{
				$(dialog).closest('.ui-dialog').find('button[action=cancel]').trigger('click');
			}

			return $.Deferred<string>(function(defer)
			{
				let autoReplaceUrl = null;	// when assigned, it is the URL to return in the defer.resolve
				let imagesReturnedFromServer = null;
				let body = $('<div>');
				let searching = $('<span>').text('Searching the image library for the same image...');
		//					let notfound = $('<span>').hide().text('No matches found.');

				body.append(searching);
		//					body.append(notfound);

				Dialogs.action({
					title: 'Checking for matching image',
					message:	body,
					buttons:    [
						{
							action:		'ok',
							id:			'resolveExternalUrlOK',
							text:		'OK',
							icons:		{ primary: 'ui-icon-check' },
							disabled:	true
						}
					],
					open:	function()
					{
						dialog = this;
						Images.Service.CheckImageUrlAgainstLibrary(url)
						.done(function(images) 
						{
							if (container._imageLoadError)	// may have happened while work was being done
								ForceCancel();

							imagesReturnedFromServer = images;
							searching.hide();
							if (images.length)
							{
								Customers.Service.getCustomerIdForApplication(container._applicationId)
								.done(function(customerID)
								{
									if (customerID === 0)
										body.append(ImagesToContent(images));
									else
									{
										for (let i = 0; i < images.length; i++)
										{
											if (images[i].CustomerID === customerID)
											{
												body.append($('<div>')
													.text('The URL has been replaced by the same image in the Image Library. The error is fixed.'));
												//body.append( // delivers the data to the dialog's done function
												//	$(`<input type="radio" id="resolveExternalUrlCustomerId${i}" name="resolveExternalUrlCustomerId" value="${i}" />`).hide());
												$('#resolveExternalUrlOK').button('option', 'disabled', false);
												$(dialog).closest('.ui-dialog').find('button[action=cancel]').button('option', 'disabled', true);
							
												let image = new Images.Image(images[i]);
												autoReplaceUrl = image.URL();

												ForceOK();
												return;
											}
										}
										ForceCancel();
									}
								})
								.fail(function()
								{
									// due to an invalid URL. Use this to establish an error message
									ForceCancel();
								});

							}
							else
							{
								Widget.UploadImageByUrlPane.UploadImageByUrlDialog(url, container._applicationId)
									.done(function(imageData)
									{
										autoReplaceUrl = imageData.URL();
										ForceOK();
									})
									.fail(function()
									{
										ForceCancel();
									});

		//									notfound.show();
							}
						})
						.fail(function () {
							ForceCancel();
						});
					}
				})
				.done(function(action, thisDialog) {
					if (autoReplaceUrl)
						defer.resolve(autoReplaceUrl);
					else
					{
						let checkedValue = thisDialog.find('[name=resolveExternalUrlCustomerId]:checked').val();
						if (!Object.isNullUndefinedOrEmpty(checkedValue))
						{
							let image = new Images.Image(imagesReturnedFromServer[parseInt(checkedValue)]);
							defer.resolve(image.URL());
						}
					}
				})
				.fail(defer.reject);
			}).promise();

		}

		/**
		 * Determines if the URL is valid. If not, it returns an error message.
		 * @param url
		 * Promise returns done when valid; fail with an error code:
		 * 1 - Image is outside of the Image Library.
		 * 2 - Image could not be loaded, but looks like its in the Image Library.
		 * 3 - No URL supplied.
		 */
		public ValidateUrl(url: string) : JQueryPromise<number>
		{
			let self = this;
			self._imageLoadError = false;
			return $.Deferred<number>(function(defer)
			{
				if (Object.isNullUndefinedOrWhitespace(url))
					defer.reject(3);
				else if (!Images.IsValidImageUrl(url))
					defer.reject(1);		
				else
				{
				// attempt to load the image through its URL
				// Creates a new instance each time to ensure the event handling closures reflect the newest instance of defer.
					let imageHolder = $('#ImageLibraryLoader').remove();
					imageHolder = $('<img>').css('position', 'absolute').css('left', '100000px').attr('id', 'ImageLibraryLoader');
					imageHolder.on('load', function(evt)
						{
							imageHolder.remove();
							defer.resolve();
						});
					imageHolder.on('abort error', function(evt)
						{
							imageHolder.remove();
							self._imageLoadError = true;
							defer.reject(2);
						});
					$('body').append(imageHolder);
					
					imageHolder.attr('src', url);
				}
			}).promise();


		}
	}	// end class ImageUrlManager

}