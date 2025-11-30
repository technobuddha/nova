namespace Versioning
{
	export interface AppVersion
	{
		ID:						number;
		ApplicationID:			number;
		VersionNumber:			number;
		Created:				Date;
		UserDisplayName:		string;
		ReleaseStateID:			number;
		Description:			string;
		Restored:				Date;
		ApplicationJson:		string;
		uri:					string;
	}

	export enum CheckOutState
	{
		NotCheckedOut		= 0,
		CheckedOut			= 1,
		AlreadyCheckedOut	= 2,
		ChangedCheckedOut	= 3,
		UserLoggedOut		= 100
	}

	export interface CheckOutDetails
	{
		IsCheckedOut:			boolean;
		MembershipProviderKey:	string;
		UserName:				string;
		CheckedOutTimestamp:	Date;
		ChangedSinceCheckout:	boolean;
	}

	interface Difference
	{
		Type:							string;
		HasPropertyChanges:				boolean;
		HasChildrenWithPropertyChanges:	boolean;
	}



	/*
	The Versioning object supports versioning of applications
	and checkout/in of applications.
	This class is a thin layer designed to call the Versioning WCF service.
	*/


	// Runs the checkout process, calling the appropriate callback function
	// when completed.
	// * onlyExistingUser - When true, only check out if the logged in user is a match.
	// ASYNC returns promise
	// Resolve when:  All operations succeeded. Checked out.
	// Reject when: Canceled or error
	export function checkOut(pageState: PageStateProxy, onlyExistingUser: boolean): JQueryPromise<void>
	{
		return $.Deferred<void>(function(whenCompleted)
		{
			let appId = pageState.applicationId;

			function _success()
			{
				pageState.page.applicationPage('checkOut', Access.getDisplayName());

				whenCompleted.resolve();
			}

			function _useCheckOut()
			{
				Service.checkOut(appId)
				.done
				(	function(state)
					{
						if(state === CheckOutState.NotCheckedOut)	// rare case: check out failed because another request logged in simultaneously and won
							_useCannotCheckOut();
						else
							_success();
					}
				)
				.fail(whenCompleted.reject)
				;
			}

			function _useCannotCheckOut()
			{
				getCheckOutDetails(appId)
				.done
				(
					function(details)
					{
						let userName = Escape.HTML(details.UserName);

						Dialogs.messageBox
						(
							{
								title:		'Cannot edit',
								message:	'This application is already checked out to <span style="font-weight:bold;">' +
											userName + '</span>. You cannot edit until they check in.<br />Check out occurred at ' +
											details.CheckedOutTimestamp.format('longDateTime') + '.', // NOTE: format mask name is defined in technobuddha
								buttons:		{ ok: true, cancel: false },
								checkbox:
								{
									label:		'I know that nobody is currently editing. Give me the option to check out.',
									checked:	false
								},
								width:		500
							}
						)
						.done
						(	function(result)
							{
								if(result.checked)
								{
									Dialogs.messageBox
									(
										{
											title:		'Override existing check out',
											message:	'Please verify with <span style="font-weight:bold;">' + userName + '</span> if possible before confirming this check out operation.<br />' +
														'If the user is actually still working on this application, you both could be editing and whomever saves last will be the only one whose changes are applied.' +
														'<ul><li>If you want override the checkout so you can edit, click <span class="ui-icon ui-icon-check" style="display:inline-block;vertical-align:middle;" /> (OK).</li>' +
														'<li>If you want to preserve the other user\'s check out, click <span class="ui-icon ui-icon-close" style="display:inline-block;vertical-align:middle;" /> (Cancel).</li></ul>' +
														'Check out occurred at ' + details.CheckedOutTimestamp.format('mediumDateTime') + '.',
										}
									)
									.done
									(	function()
										{
											forceCheckIn(appId, 0)	//!!!PENDING: ReleaseStateID instead of 0
											.done
											(	function()
												{
													_useCheckOut();
													whenCompleted.resolve();
												}
											)
											.fail(whenCompleted.reject);
										}
									)
									.fail(whenCompleted.reject)
									;
								}
								else
									whenCompleted.reject();
							}
						);
					}
				)
				.fail(whenCompleted.reject);
			}

			function _useCheckOutWithConfirmation()
			{
				getCheckOutDetails(appId)
				.done
				(	function(details)
					{
						Dialogs.confirm
						(
							{
								title:		'Already checked out',
								message:	'You have already checked out this application from another browser or location.<br /><br />' +
											'WARNING: Continuing to edit this application here will cause unsaved edits from the previous location to be lost!<br />' +
											'<ul><li>If you want to resume editing here, click OK. Choosing this will lose unsaved work at the other location.</li>' +
											'<li>If you want to resume editing at the other browser or location, click Cancel.</li></ul>Checked out timestamp: ' +
											details.CheckedOutTimestamp.format('shortDateTime'), // NOTE: toString mask name is defined in technobuddha
							}
						)
						.done(_useCheckOut)
						.fail(whenCompleted.reject)
						;
					}
				)
				.fail(whenCompleted.reject)
				;
			}

			getCheckOutState(appId)
			.done
			(	function(state)
				{
					switch (state)
					{
						case CheckOutState.NotCheckedOut:
						{
							if(onlyExistingUser)
								whenCompleted.reject();
							else
								_useCheckOut();
							break;
						}

						case CheckOutState.CheckedOut:	// checked out to another user
						{
							if(onlyExistingUser)
								whenCompleted.reject();
							else
								_useCannotCheckOut();
							break;
						}

						case CheckOutState.AlreadyCheckedOut:	// already checked out to the current user. Nothing to do
						{
							_success();
							break;
						}

						case CheckOutState.ChangedCheckedOut:	// already checked out to the current user, but from a different useragent or ip address
						{
							_useCheckOutWithConfirmation();
							break;
						}

						case CheckOutState.UserLoggedOut: // User was logged out. Check out is no longer valid for them.
						{
							whenCompleted.reject();	// intentionally first
							if(!$('.dialoglogin').length)
								Access.keepAlive(true);
							break;
						}
					}
				}
			)
			.fail(whenCompleted.reject)
			;
		}).promise();
	}

	// This assumes UI for confirming or discarding has happened, and any saving has happened.
	// whenCompleted is a defer object and is required. Its resolve or reject functions will be called.
	// ASYNC returns promise
	// Resolve when: All operations succeeded. Checked in.
	// Reject when: Canceled or error.
	export function checkIn(pageState: PageStateProxy, releaseStateId: number, description: string): JQueryPromise<void>
	{
		return $.Deferred<void>(function(whenCompleted)
		{
			let appId = pageState.applicationId;

			Service.checkIn(appId, releaseStateId, description)
			.done
			(	function(success)
				{
					if(success)
					{
						pageState.page.applicationPage('checkIn');
						if(releaseStateId)
							pageState.application.ReleaseStateId = releaseStateId;
						whenCompleted.resolve();
					}
					else
						whenCompleted.reject();
				}
			)
			.fail(whenCompleted.reject);
		}).promise();
	}

	// ASYNC function.
	// Forces any check out state to be checked in the application,
	// independent of the current user.
	// Creates a new version so long as releaseId is a valid ReleaseState key.
	// Returns nothing.
	// ASYNC returns promise
	// Resolve when: Ajax request succeeds
	// Reject when: Ajax request fails	export function forceCheckIn
	export function forceCheckIn(applicationID: number, releaseStateID: number): JQueryPromise<boolean>
	{
		return Service.forceCheckIn(applicationID, releaseStateID);
	}

	// ASYNC function.
	// Determines if the application has been checked out.
	// Identifies if the checkout belongs to the current user or not.
	// Returns nothing.
	// ASYNC returns promise
	// Resolve when: Ajax request succeeds
	// Resolve is passed an integer with these values:
	//	0 - Not checked out
	//	1 - Checked out but to another user
	//	2 - Checked out to the current user with the same browser user agent and ip address
	//	3 - Checked out to the current user with a different browser user agent and ip address
	//	100 - User was logged out. Check out is no longer valid for them.
	// Reject when: Ajax request fails
	export function getCheckOutState(applicationID: number): JQueryPromise<CheckOutState>
	{
		return Service.getCheckOutState(applicationID);
	}

	// ASYNC function.
	// Gets a checkOutDetails object with details about the application's
	// check out state.
	// Returns nothing.
	// ASYNC returns promise
	// Resolve when: Ajax request succeeds
	// Resolve passes the checkOutDetails object which indicates if there is a checkout,
	// the timestamp and the user name.
	// Reject when: Ajax request fails
	export function getCheckOutDetails(applicationID: number): JQueryPromise<CheckOutDetails>
	{
		return Service.getCheckOutDetails(applicationID);
	}

	// ASYNC function.
	// Gets an AppVersion object based on the ID of the AppVersion record.
	// Returns nothing.
	// ASYNC returns promise
	// Resolve when: Ajax request succeeds
	// Resolve passes the AppVersion object
	// Reject when: Ajax request fails
	export function getVersion(appVersionID: number, lightweight: boolean = false): JQueryPromise<AppVersion>
	{
		return Service.getVersion(appVersionID, lightweight);
	}

	export function openApplicationPage(appVersion: AppVersion): JQuery //void
	{
		let page = Applications.getPage(appVersion.ApplicationID, appVersion.ID);
		if(page)
		{
			page.page('restore');
			return page;
		}
		page = Applications.createEmptyApplicationPage(appVersion.ApplicationID, appVersion.ID);

		let completeApp = new Applications.CompleteApplication(JSON.parse(appVersion.ApplicationJson));
		let application = completeApp.Application;
		application.uri = appVersion.uri;
		let snapShot	= new Applications.SnapShot
		(
			{
				application:		application,
				modules:			completeApp.Modules,
				definitions:		application.Definitions,
				labels:				application.Labels,
				reopenModuleIds:	(application instanceof Applications.FlowApplication) ? [ application.Flow.Reference ] : [],
			}
		);
		page.applicationPage('applySnapShot', snapShot);
		page.applicationPage('configureForVersion', appVersion);
		return page
	}

	// ASYNC function.
	// Overwrites the current version's application and module records
	// with the data from the requested AppVersion.
	// The current version is first written as a new version.
	// Avoid calling this without explicit user permission.
	// Returns nothing.
	// ASYNC returns promise
	// Resolve when: Ajax request succeeds
	// Reject when: Ajax request fails or if the app could
	// not be checked out.
	export function replaceCurrentVersion(appVersionID: number, reason: string): JQueryPromise<void>
	{
		return $.Deferred<void>(function(defer)
		{
			Service.replaceCurrentVersion(appVersionID, reason)
			.done
			(	function(success)
				{
					if(success)
						defer.resolve();
					else
						defer.reject('check in failed');
				}
			)
			.fail(defer.reject)
			;
		}).promise();
	}

	// ASYNC function.
	// Gets the next version number that will be issued to this Application.
	// Returns nothing.
	// ASYNC returns promise
	// Resolve when: Ajax request succeeds
	// Resolve passes the version number (integer)
	// Reject when: Ajax request fails
	export function peekNextVersionNumber(applicationID: number): JQueryPromise<number>
	{
		return Service.peekNextVersionNumber(applicationID);
	}

	// ASYNC function.
	// Executes a comparison between two versions of the same app.
	// Returns nothing.
	// * earlierAppVersionId - ID to AppVersion that is earlier
	// * laterAppVersionId - ID to AppVersion that is later. If you want "current version", supply 0.
	// ASYNC returns promise
	// Resolve when: Ajax request succeeds
	// Resolve passes the list of IDifferenceResults which describes the top level
	// elements of Application Properties, Modules, and Definitions. They contain
	// children to describe each in great detail.
	// Reject when: Ajax request fails
	export function compareVersions(earlierAppVersionID: number, laterAppVersionID: number): JQueryPromise<Difference>
	{
		return $.Deferred(function(defer)
		{
			Service.compareVersions(earlierAppVersionID, laterAppVersionID)
			.done
			(	function(diffResults)
				{
					if (diffResults)
						defer.resolve(diffResults);
					else
						defer.reject('not found');
				}
			)
			.fail(defer.reject)
			;
		}).promise();
	}

	export namespace Service
	{
		export function checkOut(applicationID: number): JQueryPromise<CheckOutState>
		{
			return Ajax<CheckOutState>('Versioning', 'CheckOut', { applicationId: applicationID });
		}

		export function checkIn(applicationID: number, releaseStateID: number, description: string): JQueryPromise<boolean>
		{
			return Ajax<boolean>('Versioning', 'CheckIn', { applicationId: applicationID, releaseStateId: releaseStateID, description: description});
		}

		export function getCheckOutState(applicationID: number): JQueryPromise<CheckOutState>
		{
			return Ajax<CheckOutState>('Versioning', 'GetCheckOutState', { applicationId: applicationID });
		}

		export function getCheckOutDetails(applicationID: number): JQueryPromise<CheckOutDetails>
		{
			return $.Deferred<CheckOutDetails>(function(defer)
			{
				Ajax<any>('Versioning', 'GetCheckOutDetails', { applicationId: applicationID })
				.done
				(	function(result)
					{
						result.CheckedOutTimestamp = $.jsonToDate(result.CheckedOutTimestamp)
						defer.resolve(<CheckOutDetails>result);
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}

		export function forceCheckIn(applicationID: number, releaseStateID: number): JQueryPromise<boolean>
		{
			return Ajax<boolean>('Versioning', 'ForceCheckIn', { applicationId: applicationID, releaseStateId: releaseStateID} );
		}

		export function peekNextVersionNumber(applicationID: number): JQueryPromise<number>
		{
			return Ajax<number>('Versioning', 'PeekNextVersionNumber', { applicationId: applicationID });
		}

		export function getCurrentVersionNumber(applicationID: number): JQueryPromise<number>
		{
			return Ajax<number>('Versioning', 'GetCurrentVersionNumber', { applicationId: applicationID });
		}

		export function getVersion(applicationVersionID: number, lightweight: boolean = false): JQueryPromise<AppVersion>
		{
			return $.Deferred<AppVersion>(function(defer)
			{
				Ajax<any>('Versioning', 'GetVersion', { appVersionId: applicationVersionID, lightweight: lightweight} )
				.done
				(	function(result)
					{
						if(result)
						{
							result.Created	= $.jsonToDate(result.Created);
							result.Restored	= $.jsonToDate(result.Restored);
							defer.resolve(<AppVersion>result);
						}
						else
							defer.reject();
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}

		export function replaceCurrentVersion(appVersionID: number, reason: string): JQueryPromise<boolean>
		{
			return Ajax<boolean>('Versioning', 'ReplaceCurrentVersion', { appVersionId: appVersionID, reason: reason });
		}

		export function compareVersions(earlierApplicationVersionID: number, laterApplicationVersionID: number): JQueryPromise<Difference[]>
		{
			return Ajax<Difference[]>
			(	'Versioning',
				'CompareVersions',
				{ earlierAppVersionId: earlierApplicationVersionID, laterAppVersionId: laterApplicationVersionID }
			);
		}

		export function listVersions(applicationID: number, ascending: boolean, includeCurrent: number): JQueryPromise<Array<AppVersion>>
		{
			return $.Deferred<Array<AppVersion>>(function(defer)
			{
				Ajax<Array<any>>('Versioning', 'ListVersions', { applicationId: applicationID, ascending: ascending, includeCurrent: includeCurrent })
				.done
				(	function(versions)
					{
						_.each
						(	versions,
							function(version)
							{
								version.Created	= $.jsonToDate(version.Created);
							}
						);

						defer.resolve(<Array<AppVersion>>versions);
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
	}
}