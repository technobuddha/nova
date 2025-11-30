namespace Images
{
	let	_s3Bucket: string	= null;

	export class Image
	{
		constructor(object?: any)
		{
			this.ID				= _.defaultTo(object && object.ID,			null);
			this.CustomerID		= _.defaultTo(object && object.CustomerID,	null);
			this.Extension		= _.defaultTo(object && object.Extension,	null);
			this.Filename		= _.defaultTo(object && object.Filename,	null);
			this.Color			= _.defaultTo(object && object.Color,		null);
			this.Description	= _.defaultTo(object && object.Description,	null);
			this.Tags			= _.defaultTo(object && object.Tags,		null);
			this.Width			= _.defaultTo(object && object.Width,		null);
			this.Height			= _.defaultTo(object && object.Height,		null);
			this.Deprecated		= _.defaultTo(object && object.Deprecated,	false);
		}

		public		ID:				string;
		public		CustomerID:		number;
		public		Extension:		string;
		public		Filename:		string;
		public		Color:			number;
		public		Description:	string;
		public		Tags:			Array<string>;
		public		Width:			number;
		public		Height:			number;
		public		Deprecated:		boolean;

		public		URL():			string
		{
			return `http://${_s3Bucket}.s3.amazonaws.com/${this.ID}${this.Extension}`;
		}

		public		thumbnail():	string
		{
			return `http://${_s3Bucket}.s3.amazonaws.com/${this.ID}_t${this.Extension}`;
		}

		public		serialize():	Image
		{
			return $.extend({ $type: Image.$type }, this);
		}

		static		$type:			string		= 'Image';
	}

	//#region export function initialize
	export function initialize(callback)
	{
		Configuration.Service.get('Image.Bucket')
		.done
		(	function(bucket)
			{
				_s3Bucket	= bucket;
				if(callback) callback();
			}
		);
	}
	//#endregion

	export function ValidImageDomain()
	{
		return `${_s3Bucket}.s3.amazonaws.com`;
	}

// Will hold the legal image domain for images that is checked
// by IsValidImageUrl. Its value comes from the server side.
	let legalImageDomain = null;

	/**
	 * The URL for any image tag must either by blank or have
	 * a specific domain to our own S3 buckets.
	 * This code is shared by the elizaimagelibrary plugin.
	 * @param url
	 */
	export function IsValidImageUrl(url: string): boolean
	{
		if (!legalImageDomain)
			legalImageDomain = Images.ValidImageDomain();
		return url === '' || url.toLowerCase().indexOf(legalImageDomain) > -1;
	}




	//#region URLtoID
	export function URLtoID(url: string) : string
	{
		var parser = document.createElement('a');
		parser.href = url;
		let m = /([0-9a-f]{40})/.exec(parser.pathname);
		return m && m.length ? m[1] : null;
	}
	//#endregion


	export namespace Service
	{
		export function exists(id: string, customerID: number): JQueryPromise<boolean>
		{
			return Ajax<boolean>('Images', 'Exists', { id: id, customerID: customerID });
		}

		export function upload(dataURI: string, filename: string, customerID: number, color: number, description: string, tags: Array<string>, width: number, height: number): JQueryPromise<Images.Image>
		{
			return Ajax<Images.Image>('Images', 'Upload', { dataURI: dataURI, filename: filename, customerID: customerID, color: color, description: description, tags: tags, width: width, height: height });
		}
		export function captureFromURL(imageUrl: string, filename: string, customerID: number, color: number, description: string, tags: Array<string>, width: number, height: number, testCall: boolean = false): JQueryPromise<Images.Image>
		{
			return Ajax<Images.Image>('Images', 'CaptureFromURL', { imageUrl: imageUrl, filename: filename, customerID: customerID, color: color, description: description, tags: tags, width: width, height: height, testCall: testCall });
		}

		export function search(id: string, customerID: number, filename: string, color: number, description: string, tags: string, deprecated: boolean, limit: number, skip: number): JQueryPromise<Search.ImageSearchResult>
		{
			return $.Deferred<Search.ImageSearchResult>(function(defer)
			{
				Ajax<Search.ImageSearchResult>
				(	'Images',
					'Search',
					{
						id:				id,
						customerID:		customerID,
						filename:		filename,
						color:			color,
						description:	description,
						tags:			tags,
						deprecated:		deprecated,
						limit:			limit,
						skip:			skip,
					}
				)
				.done
				(	function(result)
					{
						result.Images	= _.map(result.Images, (image) => new Images.Image(image));
						defer.resolve(result);
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}

		export function pickerSearch(customerID: number, matchToAnyText: string, color: number, limit: number, skip: number): JQueryPromise<Search.ImageSearchResult>
		{
			if (customerID === null)
				throw new Error('customerID is required');
			return $.Deferred<Search.ImageSearchResult>(function(defer)
			{
				Ajax<Search.ImageSearchResult>
				(	'Images',
					'PickerSearch',
					{
						customerID:		customerID,
						matchToAnyText:	matchToAnyText,
						color:			color,
						limit:			limit,
						skip:			skip,
					}
				)
				.done
				(	function(result)
					{
						result.Images	= _.map(result.Images, (image) => new Images.Image(image));
						defer.resolve(result);
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}

		export function get(id: string, customerID: number): JQueryPromise<Image>
		{
			return $.Deferred<Image>(function(defer)
			{
				Ajax<Image>('Images', 'Get', { id: id, customerID: customerID })
				.done
				(	function(image)
					{
						defer.resolve(new Image(image));
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}

		export function set(image: Image): JQueryPromise<void>
		{
			return Ajax<void>('Images', 'Set', { id: image.ID, customerID: image.CustomerID, filename: image.Filename, color: image.Color, description: image.Description, tags: image.Tags, deprecated: image.Deprecated });
		}

		export interface ImageDuplicateCheck
		{
			ID:				string;
			Sha1:			string;
			Filename:		string;
			CustomerID:		number;
		}

		export interface ImageDuplicateCheckResult
		{
			ID:					string;
			CloudDuplicate:		boolean;
			LocalDuplicates:	string[];
		}

		export function checkDuplicates(checks: ImageDuplicateCheck[]): JQueryPromise<ImageDuplicateCheckResult[]>
		{
			return Ajax<ImageDuplicateCheckResult[]>('Images', 'CheckDuplicates', { checks: checks });
		}

		export function CheckImageUrlAgainstLibrary(imageUrl: string): JQueryPromise<Image[]>
		{
			return Ajax<Image[]>('Images', 'CheckImageUrlAgainstLibrary', { imageUrl: imageUrl });
		}
	}
}
