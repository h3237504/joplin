import * as React from 'react';
import { FunctionComponent } from 'react';
import { join } from 'path';
import { ConfigScreenStyles } from '../configScreenStyles';
import InteropService from '@joplin/lib/services/interop/InteropService';
import Folder from '@joplin/lib/models/Folder';
import shim from '@joplin/lib/shim';
import makeImportExportCacheDirectory from './utils/makeImportExportCacheDirectory';
import TaskButton, { OnProgressCallback, SetAfterCompleteListenerCallback, TaskStatus } from './TaskButton';
import grade1PackBase64 from './grade1Pack';

interface Props {
	styles: ConfigScreenStyles;
}

// One-tap import of the embedded 一年级学习包 (grade-1 poems/characters JEX).
const Grade1ImportButton: FunctionComponent<Props> = props => {
	const runImportTask = async (
		_onProgress: OnProgressCallback,
		setAfterCompleteListener: SetAfterCompleteListenerCallback,
	) => {
		const existing = await Folder.loadByFields({ title: '一年级', deleted_time: 0 });
		if (existing) {
			return { success: true, warnings: ['「一年级」笔记本已存在，没有重复导入。'] };
		}

		const importTargetPath = join(await makeImportExportCacheDirectory(), 'grade1-pack.jex');
		setAfterCompleteListener(async () => {
			await shim.fsDriver().remove(importTargetPath);
		});
		await shim.fsDriver().writeFile(importTargetPath, grade1PackBase64, 'base64');

		const status = await InteropService.instance().import({
			path: importTargetPath,
			format: 'jex',
			destinationFolderId: null,
		});
		return { success: true, warnings: status.warnings };
	};

	return (
		<TaskButton
			taskName='导入一年级学习包'
			description='内置的一年级古诗和生字，点一下导入到「一年级」笔记本（只导一次）。'
			buttonLabel={(status: TaskStatus) => status === TaskStatus.InProgress ? '导入中...' : '导入一年级学习包'}
			finishedLabel='导入成功！'
			styles={props.styles}
			onRunTask={runImportTask}
		/>
	);
};

export default Grade1ImportButton;
