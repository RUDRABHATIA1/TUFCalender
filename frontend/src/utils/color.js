import tinycolor from 'tinycolor2'

export const getOpposingTextColor = (backgroundColor, fallback = '#0f172a') => {
	const color = tinycolor(backgroundColor)

	if (!color.isValid()) {
		return fallback
	}

	return color.complement().toHexString()
}
