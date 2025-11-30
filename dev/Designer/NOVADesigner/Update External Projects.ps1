#
# Gets the latest on external projects needed by NOVADesigner, and then builds them in Release mode.
#
# PREREQUISITES:
# * Windows Management Framework 3.5 or higher
#   VS's PowerShell Interactive Window command requires it. If using that command prompts, install it.
#   https://www.microsoft.com/en-us/download/confirmation.aspx?id=40855
#   It will prompt to select from a list of files. Only need: Windows6.1-KB2819745-x64-MultiPkg.msu
#
# * Team Foundation Server Power Tools 2015
#   This is found in VS's Tools; Extensions and Updates.
#   However, the default installation omits the PowerShell Cmdlets needed!
#   Go into Powershell Interactive Window and type:
#   Add-PSSnapin Microsoft.TeamFoundation.PowerShell
#   If it gives an error, the cmdlets need to be installed.
#   Run the installer from here:
#   https://marketplace.visualstudio.com/items?itemName=TFSPowerToolsTeam.MicrosoftVisualStudioTeamFoundationServer2015Power
#

$msBuild="C:\Windows\Microsoft.NET\Framework\v4.0.30319\MSBuild.exe"
Add-PSSnapin Microsoft.TeamFoundation.PowerShell

# Common
echo "--------------------------------------------------------------------------------------------------"
echo "Common"
echo "--------------------------------------------------------------------------------------------------"
cd C:\Engineering\CloudX\Common
echo "Getting Latest..."
Update-TfsWorkspace -Item * -Recurse

echo "Building in Release mode..."
& $msBuild Common.sln /p:Configuration=Release /verbosity:minimal

# CloudCoordinator
echo "--------------------------------------------------------------------------------------------------"
echo "CloudCoordinator"
echo "--------------------------------------------------------------------------------------------------"
cd C:\Engineering\CloudX\CloudCoordinator
echo "Getting Latest..."
Update-TfsWorkspace -Item * -Recurse

echo "Building in Release mode..."
& $msBuild CloudCoordinator.sln /p:Configuration=Release /verbosity:minimal

# SalesforceDataAccess
echo "--------------------------------------------------------------------------------------------------"
echo "SalesforceDataAccess"
echo "--------------------------------------------------------------------------------------------------"
cd C:\Engineering\CloudX\SalesforceDataAccess
echo "Getting Latest..."
Update-TfsWorkspace -Item * -Recurse

echo "Building in Release mode..."
& $msBuild SalesforceDataAccess.sln /p:Configuration=Release /verbosity:minimal

# CustomersProgramsAndApplications
echo "--------------------------------------------------------------------------------------------------"
echo "CustomersProgramsAndApplications"
echo "--------------------------------------------------------------------------------------------------"
cd C:\Engineering\CloudX\CustomersProgramsAndApplications
echo "Getting Latest..."
Update-TfsWorkspace -Item * -Recurse

echo "Building in Release mode..."
& $msBuild CustomersProgramsAndApplications.sln /p:Configuration=Release /verbosity:minimal

# SalesforceMeetsCloudCoordinator
echo "--------------------------------------------------------------------------------------------------"
echo "SalesforceMeetsCloudCoordinator"
echo "--------------------------------------------------------------------------------------------------"
cd C:\Engineering\CloudX\SalesforceMeetsCloudCoordinator
echo "Getting Latest..."
Update-TfsWorkspace -Item * -Recurse

echo "Building in Release mode..."
& $msBuild SalesforceMeetsCloudCoordinator.sln /p:Configuration=Release /verbosity:minimal

echo "--------------------------------------------------------------------------------------------------"
echo "General cleanup"
echo "--------------------------------------------------------------------------------------------------"
# js files in Scripts are artifacts of the typescript minimize process.
# removal ensures that those left behind after a typescript file was deleted or renamed are 
# never included in the bundled js files.
Remove-Item -Path $PSScriptRoot\Scripts -Include *.js -Recurse

echo "COMPLETED"