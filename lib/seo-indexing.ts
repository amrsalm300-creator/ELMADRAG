/*
 * الصفحات اللي بتدخل خريطة الموقع وبتتفهرس هي اللي فيها محتوى حقيقي مكتوب.
 * صفحة مباراة من غير معاينة منشورة، وصفحة لاعب من غير نص مكتوب، بتفضل شغالة
 * للناس اللي معاهم اللينك، بس مش بتتقدّم لجوجل ومكتوب عليها noindex.
 * لما المحتوى يتحط، الشرطين دول بيتحلّوا لوحدهم وترجع تتفهرس.
 */

/** صفحة المباراة بتتفهرس بس لو فيها معاينة منشورة بنص مكتوب. */
export const matchHasRealContent = (match: { previewPublished?: boolean }): boolean => match.previewPublished === true;

/** صفحة اللاعب بتتفهرس بس لو ليها نص مكتوب. مفيش لاعب عنده نص لحد دلوقتي، فكلهم noindex. */
export const playerHasRealContent = (player: { prose?: string | null }): boolean => Boolean(player.prose && player.prose.trim().length > 0);

/**
 * صفحة الفريق بتتفهرس لما يبقى فيها نص مكتوب عن الفريق نفسه (سيرة أو تحليل).
 * لحد ما ده يحصل الصفحة جداول متولّدة من نتايج وتقييمات، فبتفضل noindex,follow
 * ومش بتدخل خريطة الموقع. لما الفريق ياخد نص، الشرط ده بيتحقق لوحده وترجع تتفهرس.
 */
export const teamHasRealContent = (team: { prose?: string | null } = {}): boolean => Boolean(team.prose && team.prose.trim().length > 0);
