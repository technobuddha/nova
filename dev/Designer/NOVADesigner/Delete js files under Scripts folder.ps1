#
# Deletes all .js files in the \scripts folder and its children
#

echo "--------------------------------------------------------------------------------------------------"
echo "Delete .js files under the \Scripts folder"
echo "--------------------------------------------------------------------------------------------------"
# js files in Scripts are artifacts of the typescript minimize process.
# removal ensures that those left behind after a typescript file was deleted or renamed are 
# never included in the bundled js files.
Remove-Item -Path $PSScriptRoot\Scripts -Include *.js -Recurse

echo "COMPLETED"